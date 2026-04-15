import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import WebSocket from 'ws';
import { Vessel } from './entities/vessel.entity';
import { VesselPosition } from './entities/vessel-position.entity';
import { AisParserService, ParsedAisMessage } from './ais-parser.service';
import { PortEventService } from './port-event.service';
import { AIS_ZONES } from '../../config/ais.config';
import { createPoint } from '../../shared/geo.utils';
import { VESSEL_REGISTRY } from '../../database/seeds/vessels-registry.seed';

/**
 * Service principal AIS — connexion WebSocket aisstream.io
 * - Reconnexion automatique avec backoff exponentiel (1s → 60s)
 * - Échantillonnage différencié par zone (Afrique 1/min, Monde 1/10min)
 * - Buffer en mémoire pour écriture batch PostgreSQL
 */
@Injectable()
export class AisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AisService.name);
  private ws: WebSocket | null = null;
  private reconnectDelay = 1000;
  private readonly maxReconnectDelay = 60_000;
  private isShuttingDown = false;

  /** Dernière position stockée par MMSI → timestamp (échantillonnage) */
  private lastStoredAt = new Map<number, number>();

  /** Buffer pour écriture batch */
  private positionBuffer: Partial<VesselPosition>[] = [];
  private readonly BATCH_SIZE = 100;
  private readonly FLUSH_INTERVAL_MS = 5000;
  private flushTimer: NodeJS.Timeout;

  /** MMSI → registry entry lookup for vessel enrichment */
  private readonly registryByMmsi = new Map(
    VESSEL_REGISTRY.map((v) => [v.mmsi, v]),
  );

  /** Compteurs pour monitoring */
  private stats = {
    received: 0,
    parsed: 0,
    stored: 0,
    errors: 0,
  };

  constructor(
    private readonly configService: ConfigService,
    private readonly parser: AisParserService,
    private readonly portEventService: PortEventService,
    @InjectRepository(Vessel)
    private readonly vesselRepo: Repository<Vessel>,
    @InjectRepository(VesselPosition)
    private readonly positionRepo: Repository<VesselPosition>,
  ) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('AIS_API_KEY');
    if (!apiKey) {
      this.logger.warn(
        'AIS_API_KEY not set — AIS ingestion disabled. Set it in .env to enable.',
      );
      return;
    }
    this.connect();
    this.flushTimer = setInterval(() => this.flushBuffer(), this.FLUSH_INTERVAL_MS);
  }

  onModuleDestroy() {
    this.isShuttingDown = true;
    clearInterval(this.flushTimer);
    this.ws?.close();
    this.flushBuffer();
  }

  private connect() {
    const url = this.configService.get<string>('AIS_WEBSOCKET_URL');
    const apiKey = this.configService.get<string>('AIS_API_KEY');

    this.logger.log(`Connecting to AIS stream: ${url}`);

    this.ws = new WebSocket(url!);

    this.ws.on('open', () => {
      this.logger.log('AIS WebSocket connected — subscribing to global feed');
      this.reconnectDelay = 1000;

      // Souscription globale
      const subscription = {
        APIKey: apiKey,
        BoundingBoxes: AIS_ZONES.map((z) => z.boundingBox),
        FilterMessageTypes: ['PositionReport'],
      };
      this.ws!.send(JSON.stringify(subscription));
    });

    this.ws.on('message', (data: WebSocket.Data) => {
      this.stats.received++;
      try {
        const raw = JSON.parse(data.toString());
        this.handleMessage(raw);
      } catch {
        this.stats.errors++;
      }
    });

    this.ws.on('close', () => {
      if (!this.isShuttingDown) {
        this.logger.warn(
          `AIS WebSocket closed — reconnecting in ${this.reconnectDelay}ms`,
        );
        setTimeout(() => this.connect(), this.reconnectDelay);
        this.reconnectDelay = Math.min(
          this.reconnectDelay * 2,
          this.maxReconnectDelay,
        );
      }
    });

    this.ws.on('error', (err: Error) => {
      this.logger.error(`AIS WebSocket error: ${err.message}`);
      this.stats.errors++;
    });
  }

  private async handleMessage(raw: unknown) {
    const msg = this.parser.parse(raw);
    if (!msg) return;
    this.stats.parsed++;

    // Échantillonnage : ne stocker que si le délai minimum est écoulé
    const samplingInterval = this.getSamplingInterval(msg.lat, msg.lon);
    const lastStored = this.lastStoredAt.get(msg.mmsi) ?? 0;
    const now = Date.now();

    if (now - lastStored < samplingInterval) return;

    // Upsert vessel
    await this.upsertVessel(msg);

    // Buffer position
    this.positionBuffer.push({
      mmsi: msg.mmsi,
      position: createPoint(msg.lat, msg.lon),
      speed: msg.speed,
      course: msg.course,
      heading: msg.heading,
      nav_status: msg.navStatus,
      destination: msg.destination,
      eta: msg.eta,
      received_at: msg.timestamp,
    });

    this.lastStoredAt.set(msg.mmsi, now);
    this.stats.stored++;

    // Auto-flush si buffer plein
    if (this.positionBuffer.length >= this.BATCH_SIZE) {
      await this.flushBuffer();
    }

    // Détection événements portuaires (async, ne bloque pas le flux)
    this.portEventService.evaluatePosition(msg).catch((err) => {
      this.logger.warn(`Port event evaluation error: ${err.message}`);
    });
  }

  /**
   * Détermine l'intervalle d'échantillonnage selon la zone
   * Afrique (HIGH priority) = 60s, reste du monde = 600s
   */
  private getSamplingInterval(lat: number, lon: number): number {
    for (const zone of AIS_ZONES) {
      if (zone.priority === 'HIGH') {
        const [[latMin, lonMin], [latMax, lonMax]] = zone.boundingBox;
        if (lat >= latMin && lat <= latMax && lon >= lonMin && lon <= lonMax) {
          return zone.samplingIntervalMs;
        }
      }
    }
    return AIS_ZONES[AIS_ZONES.length - 1].samplingIntervalMs; // Global fallback
  }

  /**
   * Upsert vessel with enrichment logic:
   * - If vessel exists with enriched data (vessel_type, flag, etc.), preserve those fields
   * - If vessel is new, check VESSEL_REGISTRY for a match by MMSI and populate all fields
   * - AIS-provided name/imo update existing values (they are authoritative for those fields)
   */
  private async upsertVessel(msg: ParsedAisMessage) {
    const existing = await this.vesselRepo.findOne({
      where: { mmsi: msg.mmsi },
    });

    if (existing) {
      // Update name and imo from AIS (authoritative source) but preserve enriched fields
      const updates: Partial<Vessel> = {};
      if (msg.name && msg.name !== existing.name) updates.name = msg.name;
      if (msg.imo && !existing.imo) updates.imo = msg.imo;

      // If enriched fields are still null, try to fill from registry
      if (!existing.vessel_type || !existing.flag || !existing.length || !existing.width) {
        const registry = this.registryByMmsi.get(msg.mmsi);
        if (registry) {
          if (!existing.vessel_type) updates.vessel_type = registry.vessel_type;
          if (!existing.flag) updates.flag = registry.flag;
          if (!existing.length) updates.length = registry.length;
          if (!existing.width) updates.width = registry.width;
          if (!existing.imo && !msg.imo) updates.imo = registry.imo;
        }
      }

      if (Object.keys(updates).length > 0) {
        await this.vesselRepo.update({ mmsi: msg.mmsi }, updates);
      }
    } else {
      // New vessel — check registry for enrichment
      const registry = this.registryByMmsi.get(msg.mmsi);
      const vessel: Partial<Vessel> = {
        mmsi: msg.mmsi,
        name: msg.name ?? registry?.name,
        imo: msg.imo ?? registry?.imo,
        vessel_type: registry?.vessel_type ?? undefined,
        flag: registry?.flag ?? undefined,
        length: registry?.length ?? undefined,
        width: registry?.width ?? undefined,
      };

      await this.vesselRepo.save(vessel);
    }
  }

  private async flushBuffer() {
    if (this.positionBuffer.length === 0) return;
    const batch = this.positionBuffer.splice(0);
    try {
      await this.positionRepo.insert(batch);
      this.logger.debug(`Flushed ${batch.length} positions`);
    } catch (err) {
      this.logger.error(`Flush error: ${(err as Error).message}`);
      this.stats.errors += batch.length;
    }
  }

  /** Statistiques pour le dashboard/monitoring */
  getStats() {
    return {
      ...this.stats,
      bufferSize: this.positionBuffer.length,
      trackedVessels: this.lastStoredAt.size,
      connected: this.ws?.readyState === WebSocket.OPEN,
    };
  }
}
