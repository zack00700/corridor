import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CorridorWaypoint } from './entities/corridor-waypoint.entity';
import { Corridor } from './entities/corridor.entity';

/**
 * Service de routing OSRM
 * Calcule les tracés routiers entre waypoints d'un corridor.
 *
 * - Utilise OSRM self-hosted (données OSM Afrique de l'Ouest)
 * - Fallback : ligne droite entre waypoints si OSRM non disponible
 * - Cache des polylines en mémoire (les corridors ne changent pas souvent)
 */

export interface RouteSegment {
  from: string;
  to: string;
  distanceKm: number;
  durationMin: number;
  /** Polyline encodée (format Google) ou array de [lat, lon] */
  geometry: [number, number][];
}

export interface CorridorRoute {
  corridorCode: string;
  corridorName: string;
  totalDistanceKm: number;
  totalDurationMin: number;
  segments: RouteSegment[];
  /** GeoJSON FeatureCollection pour Leaflet */
  geojson: object;
}

@Injectable()
export class RoutingService {
  private readonly logger = new Logger(RoutingService.name);
  private readonly osrmUrl: string;
  private routeCache = new Map<string, CorridorRoute>();

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(CorridorWaypoint)
    private readonly waypointRepo: Repository<CorridorWaypoint>,
    @InjectRepository(Corridor)
    private readonly corridorRepo: Repository<Corridor>,
  ) {
    this.osrmUrl = this.configService.get('OSRM_URL', 'http://localhost:5000');
  }

  /**
   * Retourne le tracé complet d'un corridor.
   */
  async getCorridorRoute(corridorCode: string): Promise<CorridorRoute | null> {
    // Cache hit
    if (this.routeCache.has(corridorCode)) {
      return this.routeCache.get(corridorCode)!;
    }

    const corridor = await this.corridorRepo.findOne({
      where: { code: corridorCode },
    });
    if (!corridor) return null;

    const waypoints = await this.waypointRepo.find({
      where: { corridor_id: corridor.id },
      order: { sequence_order: 'ASC' },
    });

    if (waypoints.length < 2) return null;

    const segments: RouteSegment[] = [];
    let totalDist = 0;
    let totalDur = 0;

    for (let i = 0; i < waypoints.length - 1; i++) {
      const from = waypoints[i];
      const to = waypoints[i + 1];

      const fromCoords = this.extractCoords(from);
      const toCoords = this.extractCoords(to);

      const segment = await this.routeSegment(
        from.name,
        to.name,
        fromCoords,
        toCoords,
      );

      segments.push(segment);
      totalDist += segment.distanceKm;
      totalDur += segment.durationMin;
    }

    const route: CorridorRoute = {
      corridorCode: corridor.code,
      corridorName: corridor.name,
      totalDistanceKm: Math.round(totalDist * 10) / 10,
      totalDurationMin: Math.round(totalDur),
      segments,
      geojson: this.toGeoJSON(corridor, waypoints, segments),
    };

    this.routeCache.set(corridorCode, route);
    return route;
  }

  /**
   * Route un segment via OSRM. Fallback sur ligne droite si OSRM est down.
   */
  private async routeSegment(
    fromName: string,
    toName: string,
    from: [number, number],
    to: [number, number],
  ): Promise<RouteSegment> {
    try {
      const url = `${this.osrmUrl}/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`;
      const response = await fetch(url, {
        signal: AbortSignal.timeout(5000),
      });

      if (response.ok) {
        const data = (await response.json()) as any;
        const route = data.routes?.[0];
        if (route) {
          const coords = route.geometry.coordinates.map(
            (c: [number, number]) => [c[1], c[0]] as [number, number],
          );
          return {
            from: fromName,
            to: toName,
            distanceKm: route.distance / 1000,
            durationMin: route.duration / 60,
            geometry: coords,
          };
        }
      }
    } catch {
      this.logger.debug(
        `OSRM unavailable for ${fromName}→${toName}, using straight line`,
      );
    }

    // Fallback : ligne droite
    return {
      from: fromName,
      to: toName,
      distanceKm: this.haversine(from, to),
      durationMin: (this.haversine(from, to) / 60) * 60, // ~60km/h estimé
      geometry: [from, to],
    };
  }

  /**
   * Convertit le tracé en GeoJSON pour Leaflet.
   */
  private toGeoJSON(
    corridor: Corridor,
    waypoints: CorridorWaypoint[],
    segments: RouteSegment[],
  ): object {
    const features: object[] = [];

    // Lignes des segments
    for (const seg of segments) {
      features.push({
        type: 'Feature',
        properties: {
          name: `${seg.from} → ${seg.to}`,
          distanceKm: Math.round(seg.distanceKm * 10) / 10,
          durationMin: Math.round(seg.durationMin),
          type: 'segment',
        },
        geometry: {
          type: 'LineString',
          coordinates: seg.geometry.map(([lat, lon]) => [lon, lat]),
        },
      });
    }

    // Points des waypoints
    for (const wp of waypoints) {
      const coords = this.extractCoords(wp);
      features.push({
        type: 'Feature',
        properties: {
          name: wp.name,
          country: wp.country_code,
          isBorder: wp.is_border,
          type: 'waypoint',
        },
        geometry: {
          type: 'Point',
          coordinates: [coords[1], coords[0]], // GeoJSON [lon, lat]
        },
      });
    }

    return {
      type: 'FeatureCollection',
      properties: {
        corridor: corridor.code,
        name: corridor.name,
      },
      features,
    };
  }

  private extractCoords(wp: CorridorWaypoint): [number, number] {
    const pos = wp.position as any;
    if (pos?.coordinates) {
      return [pos.coordinates[1], pos.coordinates[0]]; // [lat, lon]
    }
    return [0, 0];
  }

  private haversine(a: [number, number], b: [number, number]): number {
    const R = 6371;
    const dLat = ((b[0] - a[0]) * Math.PI) / 180;
    const dLon = ((b[1] - a[1]) * Math.PI) / 180;
    const sin2Lat = Math.sin(dLat / 2) ** 2;
    const sin2Lon = Math.sin(dLon / 2) ** 2;
    const c =
      sin2Lat +
      Math.cos((a[0] * Math.PI) / 180) *
        Math.cos((b[0] * Math.PI) / 180) *
        sin2Lon;
    return R * 2 * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c));
  }

  /** Vide le cache (à appeler si les waypoints changent) */
  clearCache(): void {
    this.routeCache.clear();
  }
}
