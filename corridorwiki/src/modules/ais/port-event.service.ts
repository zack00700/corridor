import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PortEvent, PortEventType } from './entities/port-event.entity';
import { Port } from './entities/port.entity';
import { TerminalDetectService } from './terminal-detect.service';
import { ParsedAisMessage } from './ais-parser.service';
import { PORT_EVENT_THRESHOLDS } from '../../config/ais.config';

/**
 * Détecte les événements portuaires à partir des positions AIS
 * - ANCHORED : vitesse < 1 kn, nav_status = 'at anchor', dans anchorage radius
 * - BERTHED  : vitesse < 0.5 kn, nav_status = 'moored', dans polygone terminal
 * - DEPARTED : vitesse > 3 kn, quitte anchorage radius
 */
@Injectable()
export class PortEventService {
  private readonly logger = new Logger(PortEventService.name);

  /** Cache en mémoire du dernier état connu par MMSI pour éviter les doublons */
  private vesselState = new Map<
    number,
    { lastEvent: PortEventType; portId: string; timestamp: Date }
  >();

  constructor(
    @InjectRepository(PortEvent)
    private readonly eventRepo: Repository<PortEvent>,
    @InjectRepository(Port)
    private readonly portRepo: Repository<Port>,
    private readonly terminalDetect: TerminalDetectService,
  ) {}

  /**
   * Évalue un message AIS et crée un événement si nécessaire
   */
  async evaluatePosition(msg: ParsedAisMessage): Promise<PortEvent | null> {
    // Trouver le port le plus proche dans le rayon d'ancrage
    const nearbyPort = await this.findNearbyPort(msg.lat, msg.lon);
    if (!nearbyPort) {
      // Navire hors de tout port — vérifier s'il part d'un port connu
      return this.checkDeparture(msg);
    }

    const lastState = this.vesselState.get(msg.mmsi);

    // Navire à quai ?
    if (
      msg.speed < PORT_EVENT_THRESHOLDS.berthedMaxSpeedKnots &&
      (msg.navStatus === 'moored' || msg.navStatus === 'at anchor')
    ) {
      const terminal = await this.terminalDetect.detectTerminal(msg.lat, msg.lon);

      if (terminal && lastState?.lastEvent !== PortEventType.BERTHED) {
        return this.createEvent(
          msg,
          nearbyPort.id,
          terminal.id,
          PortEventType.BERTHED,
        );
      }

      // Pas dans un terminal mais lent → ancré
      if (
        !terminal &&
        msg.speed < PORT_EVENT_THRESHOLDS.anchoredMaxSpeedKnots &&
        lastState?.lastEvent !== PortEventType.ANCHORED
      ) {
        return this.createEvent(
          msg,
          nearbyPort.id,
          null,
          PortEventType.ANCHORED,
        );
      }
    }

    return null;
  }

  private async checkDeparture(msg: ParsedAisMessage): Promise<PortEvent | null> {
    const lastState = this.vesselState.get(msg.mmsi);
    if (
      lastState &&
      lastState.lastEvent !== PortEventType.DEPARTED &&
      msg.speed > PORT_EVENT_THRESHOLDS.departedMinSpeedKnots
    ) {
      const event = this.createEvent(
        msg,
        lastState.portId,
        null,
        PortEventType.DEPARTED,
      );
      return event;
    }
    return null;
  }

  private async createEvent(
    msg: ParsedAisMessage,
    portId: string,
    terminalId: string | null,
    eventType: PortEventType,
  ): Promise<PortEvent> {
    const event = this.eventRepo.create({
      mmsi: msg.mmsi,
      port_id: portId,
      terminal_id: terminalId ?? undefined,
      event_type: eventType,
      timestamp: msg.timestamp,
    });

    const saved = await this.eventRepo.save(event) as PortEvent;

    this.vesselState.set(msg.mmsi, {
      lastEvent: eventType,
      portId,
      timestamp: msg.timestamp,
    });

    this.logger.log(
      `Port event: ${eventType} MMSI=${msg.mmsi} port=${portId} terminal=${terminalId ?? 'none'}`,
    );

    return saved;
  }

  /**
   * Trouve le port dont le rayon d'ancrage contient le point
   * Utilise ST_DWithin avec conversion nm → mètres
   */
  private async findNearbyPort(
    lat: number,
    lon: number,
  ): Promise<Port | null> {
    return this.portRepo
      .createQueryBuilder('p')
      .where(
        `ST_DWithin(
          p.position::geography,
          ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography,
          p.anchorage_radius_nm * 1852
        )`,
        { lat, lon },
      )
      .orderBy(
        `ST_Distance(p.position::geography, ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography)`,
      )
      .getOne();
  }
}
