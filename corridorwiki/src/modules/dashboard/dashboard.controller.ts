import { Controller, Get, Param, Query, Post, HttpException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AisService } from '../ais/ais.service';
import { ShippingService } from '../ais/entities/shipping-service.entity';
import { Port } from '../ais/entities/port.entity';
import { Vessel } from '../ais/entities/vessel.entity';
import { VesselPosition } from '../ais/entities/vessel-position.entity';
import { CorridorService } from '../corridor/corridor.service';
import { IndicatorService } from '../corridor/indicator.service';
import { RoutingService } from '../corridor/routing.service';
import { WikiService } from '../wiki/wiki.service';
import { buildMaritimeRoute, resolvePortLocation } from '../../shared/maritime-routing';

@Controller('api')
export class DashboardController {
  constructor(
    private readonly aisService: AisService,
    private readonly corridorService: CorridorService,
    private readonly indicatorService: IndicatorService,
    private readonly routingService: RoutingService,
    private readonly wikiService: WikiService,
    @InjectRepository(ShippingService)
    private readonly shippingServiceRepo: Repository<ShippingService>,
    @InjectRepository(Port)
    private readonly portRepo: Repository<Port>,
    @InjectRepository(Vessel)
    private readonly vesselRepo: Repository<Vessel>,
    @InjectRepository(VesselPosition)
    private readonly positionRepo: Repository<VesselPosition>,
  ) {}

  @Get('health')
  async health() {
    const startTime = Date.now();

    // Check database
    let dbStatus = 'ok';
    try {
      await this.corridorService.findAll();
    } catch {
      dbStatus = 'error';
    }

    // Check AIS
    const aisStats = this.aisService.getStats();

    return {
      status: dbStatus === 'ok' ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      version: '0.4.0',
      uptime: process.uptime(),
      responseTimeMs: Date.now() - startTime,
      checks: {
        database: { status: dbStatus },
        ais: {
          status: aisStats.connected ? 'ok' : 'disconnected',
          ...aisStats,
        },
        whatsapp: {
          status: process.env.WHATSAPP_ACCESS_TOKEN ? 'configured' : 'not_configured',
        },
      },
      system: {
        nodeVersion: process.version,
        memoryMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        pid: process.pid,
      },
    };
  }

  @Get('health/ready')
  async ready() {
    try {
      await this.corridorService.findAll();
      return { ready: true };
    } catch {
      throw new HttpException('Database not ready', 503);
    }
  }

  @Get('health/live')
  live() {
    return { alive: true, uptime: process.uptime() };
  }

  // ─── Corridors ──────────────────────────────────────────────

  @Get('corridors')
  async getCorridors() {
    return this.corridorService.findAll();
  }

  @Get('corridors/:code')
  async getCorridor(@Param('code') code: string) {
    return this.corridorService.findByCode(code.toUpperCase());
  }

  @Get('corridors/:code/reports')
  async getCorridorReports(
    @Param('code') code: string,
    @Query('hours') hours?: string,
  ) {
    const corridor = await this.corridorService.findByCode(code.toUpperCase());
    if (!corridor) return { error: 'Corridor not found' };
    return this.corridorService.getRecentReports(
      corridor.id,
      hours ? parseInt(hours, 10) : 6,
    );
  }

  @Get('corridors/:code/indicators')
  async getCorridorIndicators(@Param('code') code: string) {
    const corridor = await this.corridorService.findByCode(code.toUpperCase());
    if (!corridor) return { error: 'Corridor not found' };
    return this.corridorService.getCurrentIndicators(corridor.id);
  }

  // ─── Phase 2 : Summary (scores colorés par segment) ────────

  /**
   * GET /api/corridors/:code/summary
   * Retourne le résumé complet avec scores de congestion colorés.
   */
  @Get('corridors/:code/summary')
  async getCorridorSummary(@Param('code') code: string) {
    const summary = await this.indicatorService.getCorridorSummary(
      code.toUpperCase(),
    );
    if (!summary) return { error: 'Corridor not found' };
    return summary;
  }

  // ─── Phase 2 : Route (tracé OSRM + GeoJSON) ───────────────

  /**
   * GET /api/corridors/:code/route
   * Retourne le tracé routier avec polylines et GeoJSON pour Leaflet.
   */
  @Get('corridors/:code/route')
  async getCorridorRoute(@Param('code') code: string) {
    const route = await this.routingService.getCorridorRoute(
      code.toUpperCase(),
    );
    if (!route) return { error: 'Corridor not found or no waypoints' };
    return route;
  }

  // ─── Phase 2 : Recalcul manuel (dev/test) ──────────────────

  /**
   * POST /api/indicators/recalculate
   * Déclenche un recalcul manuel des indicateurs (dev uniquement).
   */
  @Post('indicators/recalculate')
  async recalculate() {
    const count = await this.indicatorService.recalculateAll();
    return { recalculated: count };
  }

  // ─── Wiki ──────────────────────────────────────────────────

  @Get('wiki')
  async getWikiEntries(@Query('corridor') corridorId?: string) {
    if (corridorId) {
      return this.wikiService.findByCorridorAndCommodity(corridorId);
    }
    return this.wikiService.findAll();
  }

  /**
   * GET /api/wiki/corridor/:code
   * Retourne les fiches wiki d'un corridor par son code.
   */
  @Get('wiki/corridor/:code')
  async getWikiByCorridorCode(
    @Param('code') code: string,
    @Query('commodity') commodity?: string,
  ) {
    const corridor = await this.corridorService.findByCode(code.toUpperCase());
    if (!corridor) return { error: 'Corridor not found' };
    return this.wikiService.findByCorridorAndCommodity(corridor.id, commodity);
  }

  // ─── Services maritimes ─────────────────────────────────────

  /**
   * GET /api/shipping-services
   * Retourne tous les services maritimes avec les coordonnées des ports
   * pour le tracé des routes maritimes sur la carte.
   */
  @Get('shipping-services')
  async getShippingServices() {
    const services = await this.shippingServiceRepo.find();
    const ports = await this.portRepo.find();

    // Build lookup maps for port name resolution
    const portByFullName = new Map<string, { lat: number; lon: number; name: string }>();
    const portByKeyword = new Map<string, { lat: number; lon: number; name: string }>();

    for (const p of ports) {
      const pos = p.position as any;
      if (!pos?.coordinates) continue;
      const entry = { lat: pos.coordinates[1], lon: pos.coordinates[0], name: p.name };

      portByFullName.set(p.name.toLowerCase(), entry);

      // Index by keywords: "Port of Mombasa" → "mombasa"
      // "Port Autonome de Lomé" → "lomé"
      const words = p.name.toLowerCase()
        .replace(/port|autonome|de|d'|of|the|\(|\)/gi, '')
        .trim()
        .split(/\s+/);
      for (const w of words) {
        if (w.length > 2) portByKeyword.set(w, entry);
      }
    }

    const resolvePort = (portName: string) => {
      const lower = portName.toLowerCase().trim();

      // 1. Exact match
      for (const [key, val] of portByFullName) {
        if (key === lower || key.includes(lower) || lower.includes(key)) {
          return { name: portName, lat: val.lat, lon: val.lon, resolved: true };
        }
      }

      // 2. Keyword match (e.g. "Lomé" matches "Port Autonome de Lomé")
      const searchWords = lower.replace(/\(.*\)/, '').trim().split(/\s+/);
      for (const word of searchWords) {
        if (word.length > 2 && portByKeyword.has(word)) {
          const val = portByKeyword.get(word)!;
          return { name: portName, lat: val.lat, lon: val.lon, resolved: true };
        }
      }

      return { name: portName, lat: null, lon: null, resolved: false };
    };

    // Also try resolving via the maritime-routing known port locations
    const resolvePortFull = (portName: string) => {
      const result = resolvePort(portName);
      if (result.resolved) return result;

      // Fallback: check maritime-routing known locations
      const loc = resolvePortLocation(portName);
      if (loc) {
        return { name: portName, lat: loc[0], lon: loc[1], resolved: true };
      }
      return result;
    };

    return services.map((s) => {
      const resolvedPorts = s.rotation_ports
        .sort((a, b) => a.order - b.order)
        .map((rp) => resolvePortFull(rp.port_name));

      // Build maritime route polyline (follows coastlines)
      const portsWithCoords = resolvedPorts
        .filter((p) => p.resolved && p.lat !== null && p.lon !== null)
        .map((p) => ({ lat: p.lat!, lon: p.lon!, name: p.name }));

      const routePoints = buildMaritimeRoute(portsWithCoords);

      return {
        id: s.id,
        carrier: s.carrier,
        serviceName: s.service_name,
        tradeLane: s.trade_lane,
        frequency: s.frequency,
        capacityTeu: s.avg_capacity_teu,
        ports: resolvedPorts,
        routePoints, // [[lat, lon], ...] — coastal polyline
      };
    });
  }

  // ─── AIS ───────────────────────────────────────────────────

  @Get('ais/stats')
  aisStats() {
    return this.aisService.getStats();
  }

  // ─── Vessels (Maritime Intelligence) ───────────────────────

  /**
   * GET /api/ais/vessels
   * Retourne tous les navires avec leur dernière position connue.
   * Filtres : ?zone=west_africa|east_africa|southern_africa|north_africa
   *           ?service=<service_id>
   *           ?search=<nom ou mmsi>
   *           ?limit=500
   */
  @Get('ais/vessels')
  async getVessels(
    @Query('zone') zone?: string,
    @Query('service') serviceId?: string,
    @Query('search') search?: string,
    @Query('limit') limit?: string,
  ) {
    const maxResults = Math.min(parseInt(limit || '500', 10), 2000);

    // Subquery: latest position per MMSI
    let query = this.positionRepo
      .createQueryBuilder('vp')
      .select([
        'DISTINCT ON (vp.mmsi) vp.mmsi AS mmsi',
        'ST_Y(vp.position) AS lat',
        'ST_X(vp.position) AS lon',
        'vp.speed AS speed',
        'vp.course AS course',
        'vp.heading AS heading',
        'vp.nav_status AS nav_status',
        'vp.destination AS destination',
        'vp.received_at AS received_at',
      ])
      .orderBy('vp.mmsi')
      .addOrderBy('vp.received_at', 'DESC');

    // Zone bounding box filter
    if (zone) {
      const zoneBounds = this.getZoneBounds(zone);
      if (zoneBounds) {
        query = query.andWhere(
          'ST_Within(vp.position, ST_MakeEnvelope(:lonMin, :latMin, :lonMax, :latMax, 4326))',
          zoneBounds,
        );
      }
    }

    const latestPositions = await query.getRawMany();

    // Get vessel metadata (name, type, flag, service)
    const mmsiList = latestPositions.map((p) => p.mmsi);
    if (mmsiList.length === 0) return [];

    const vessels = await this.vesselRepo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.current_service', 'svc')
      .where('v.mmsi IN (:...mmsiList)', { mmsiList })
      .getMany();

    const vesselMap = new Map(vessels.map((v) => [v.mmsi, v]));

    // Merge and filter
    let results = latestPositions.map((pos) => {
      const vessel = vesselMap.get(pos.mmsi);
      return {
        mmsi: pos.mmsi,
        name: vessel?.name || null,
        vesselType: vessel?.vessel_type || null,
        flag: vessel?.flag || null,
        lat: parseFloat(pos.lat),
        lon: parseFloat(pos.lon),
        speed: pos.speed ? parseFloat(pos.speed) : null,
        course: pos.course ? parseFloat(pos.course) : null,
        heading: pos.heading ? parseFloat(pos.heading) : null,
        navStatus: pos.nav_status,
        destination: pos.destination,
        receivedAt: pos.received_at,
        serviceId: vessel?.current_service_id || null,
        serviceName: vessel?.current_service?.service_name || null,
        carrier: vessel?.current_service?.carrier || null,
      };
    });

    // Filter by service
    if (serviceId) {
      results = results.filter((r) => r.serviceId === serviceId);
    }

    // Filter by search (name or MMSI)
    if (search) {
      const s = search.toLowerCase();
      results = results.filter(
        (r) =>
          r.mmsi.toString().includes(s) ||
          (r.name && r.name.toLowerCase().includes(s)) ||
          (r.destination && r.destination.toLowerCase().includes(s)),
      );
    }

    return results.slice(0, maxResults);
  }

  /**
   * GET /api/ais/vessels/:mmsi
   * Détail d'un navire avec sa dernière position.
   */
  @Get('ais/vessels/:mmsi')
  async getVessel(@Param('mmsi') mmsi: string) {
    const mmsiNum = parseInt(mmsi, 10);
    const vessel = await this.vesselRepo.findOne({
      where: { mmsi: mmsiNum },
      relations: ['current_service'],
    });

    if (!vessel) return { error: 'Vessel not found' };

    // Latest position
    const latestPos = await this.positionRepo
      .createQueryBuilder('vp')
      .select([
        'ST_Y(vp.position) AS lat',
        'ST_X(vp.position) AS lon',
        'vp.speed AS speed',
        'vp.course AS course',
        'vp.heading AS heading',
        'vp.nav_status AS nav_status',
        'vp.destination AS destination',
        'vp.received_at AS received_at',
      ])
      .where('vp.mmsi = :mmsi', { mmsi: mmsiNum })
      .orderBy('vp.received_at', 'DESC')
      .limit(1)
      .getRawOne();

    return {
      mmsi: vessel.mmsi,
      name: vessel.name,
      imo: vessel.imo,
      vesselType: vessel.vessel_type,
      flag: vessel.flag,
      length: vessel.length,
      width: vessel.width,
      serviceId: vessel.current_service_id,
      serviceName: vessel.current_service?.service_name || null,
      carrier: vessel.current_service?.carrier || null,
      position: latestPos
        ? {
            lat: parseFloat(latestPos.lat),
            lon: parseFloat(latestPos.lon),
            speed: latestPos.speed ? parseFloat(latestPos.speed) : null,
            course: latestPos.course ? parseFloat(latestPos.course) : null,
            heading: latestPos.heading ? parseFloat(latestPos.heading) : null,
            navStatus: latestPos.nav_status,
            destination: latestPos.destination,
            receivedAt: latestPos.received_at,
          }
        : null,
    };
  }

  /**
   * GET /api/ais/vessels/:mmsi/track
   * Historique des positions d'un navire (tracé réel).
   * ?hours=24 (défaut 24h, max 72h)
   */
  @Get('ais/vessels/:mmsi/track')
  async getVesselTrack(
    @Param('mmsi') mmsi: string,
    @Query('hours') hours?: string,
  ) {
    const mmsiNum = parseInt(mmsi, 10);
    const h = Math.min(parseInt(hours || '24', 10), 72);
    const since = new Date(Date.now() - h * 3600 * 1000);

    const positions = await this.positionRepo
      .createQueryBuilder('vp')
      .select([
        'ST_Y(vp.position) AS lat',
        'ST_X(vp.position) AS lon',
        'vp.speed AS speed',
        'vp.course AS course',
        'vp.nav_status AS nav_status',
        'vp.received_at AS received_at',
      ])
      .where('vp.mmsi = :mmsi', { mmsi: mmsiNum })
      .andWhere('vp.received_at >= :since', { since })
      .orderBy('vp.received_at', 'ASC')
      .getRawMany();

    return {
      mmsi: mmsiNum,
      hours: h,
      pointCount: positions.length,
      track: positions.map((p) => ({
        lat: parseFloat(p.lat),
        lon: parseFloat(p.lon),
        speed: p.speed ? parseFloat(p.speed) : null,
        course: p.course ? parseFloat(p.course) : null,
        navStatus: p.nav_status,
        receivedAt: p.received_at,
      })),
    };
  }

  /**
   * GET /api/ais/services-live
   * Vue agrégée : chaque service avec le nombre de navires et leurs positions.
   */
  @Get('ais/services-live')
  async getServicesLive() {
    const services = await this.shippingServiceRepo.find();

    const result: Array<{
      id: string;
      carrier: string;
      serviceName: string;
      tradeLane: string;
      frequency: string;
      capacityTeu: number;
      vesselCount: number;
      vessels: Array<{
        mmsi: number;
        name: string | null;
        lat: number;
        lon: number;
        speed: number | null;
        heading: number | null;
      }>;
    }> = [];
    for (const svc of services) {
      const vesselMmsis: number[] = svc.vessels_mmsi || [];

      let vessels: Array<{
        mmsi: number;
        name: string | null;
        lat: number;
        lon: number;
        speed: number | null;
        heading: number | null;
      }> = [];

      if (vesselMmsis.length > 0) {
        const positions = await this.positionRepo
          .createQueryBuilder('vp')
          .select([
            'DISTINCT ON (vp.mmsi) vp.mmsi AS mmsi',
            'ST_Y(vp.position) AS lat',
            'ST_X(vp.position) AS lon',
            'vp.speed AS speed',
            'vp.heading AS heading',
          ])
          .where('vp.mmsi IN (:...mmsis)', { mmsis: vesselMmsis })
          .orderBy('vp.mmsi')
          .addOrderBy('vp.received_at', 'DESC')
          .getRawMany();

        const vesselEntities = await this.vesselRepo
          .createQueryBuilder('v')
          .where('v.mmsi IN (:...mmsis)', { mmsis: vesselMmsis })
          .getMany();
        const nameMap = new Map(vesselEntities.map((v) => [v.mmsi, v.name]));

        vessels = positions.map((p) => ({
          mmsi: p.mmsi,
          name: nameMap.get(p.mmsi) || null,
          lat: parseFloat(p.lat),
          lon: parseFloat(p.lon),
          speed: p.speed ? parseFloat(p.speed) : null,
          heading: p.heading ? parseFloat(p.heading) : null,
        }));
      }

      result.push({
        id: svc.id,
        carrier: svc.carrier,
        serviceName: svc.service_name,
        tradeLane: svc.trade_lane,
        frequency: svc.frequency,
        capacityTeu: svc.avg_capacity_teu,
        vesselCount: vessels.length,
        vessels,
      });
    }

    return result;
  }

  /** Zone bounding boxes for vessel filtering */
  private getZoneBounds(zone: string): {
    lonMin: number;
    latMin: number;
    lonMax: number;
    latMax: number;
  } | null {
    const zones: Record<
      string,
      { lonMin: number; latMin: number; lonMax: number; latMax: number }
    > = {
      west_africa: { lonMin: -20, latMin: -5, lonMax: 15, latMax: 15 },
      east_africa: { lonMin: 30, latMin: -15, lonMax: 55, latMax: 15 },
      southern_africa: { lonMin: 10, latMin: -35, lonMax: 45, latMax: -15 },
      north_africa: { lonMin: -20, latMin: 15, lonMax: 40, latMax: 38 },
      mediterranean: { lonMin: -10, latMin: 28, lonMax: 40, latMax: 45 },
    };
    return zones[zone] || null;
  }
}
