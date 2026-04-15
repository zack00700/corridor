import { Injectable, Logger } from '@nestjs/common';

/**
 * Parse les messages AIS bruts de aisstream.io
 * SÉCURITÉ : valide et sanitize chaque champ avant stockage
 */

export interface ParsedAisMessage {
  mmsi: number;
  name?: string;
  imo?: number;
  vesselType?: string;
  lat: number;
  lon: number;
  speed: number;
  course: number;
  heading: number;
  navStatus: string;
  destination?: string;
  eta?: Date;
  timestamp: Date;
}

@Injectable()
export class AisParserService {
  private readonly logger = new Logger(AisParserService.name);

  /**
   * Parse un message aisstream.io en structure normalisée
   * Rejette les messages malformés (défense en profondeur)
   */
  parse(raw: unknown): ParsedAisMessage | null {
    try {
      const msg = raw as Record<string, unknown>;
      if (!msg || typeof msg !== 'object') return null;

      const msgType = msg['MessageType'] as string;
      if (msgType !== 'PositionReport' && msgType !== 'ShipStaticData') {
        return null;
      }

      const meta = msg['MetaData'] as Record<string, unknown>;
      const message = msg['Message'] as Record<string, unknown>;
      if (!meta || !message) return null;

      const mmsi = Number(meta['MMSI']);
      if (!this.isValidMmsi(mmsi)) return null;

      const posReport = message['PositionReport'] as Record<string, unknown>;
      if (!posReport && msgType === 'PositionReport') return null;

      // Pour PositionReport
      if (posReport) {
        const lat = Number(posReport['Latitude']);
        const lon = Number(posReport['Longitude']);
        if (!this.isValidCoordinate(lat, lon)) return null;

        return {
          mmsi,
          name: this.sanitizeString(meta['ShipName'] as string),
          lat,
          lon,
          speed: this.clamp(Number(posReport['Sog'] ?? 0), 0, 102.2),
          course: this.clamp(Number(posReport['Cog'] ?? 0), 0, 360),
          heading: this.clamp(Number(posReport['TrueHeading'] ?? 0), 0, 360),
          navStatus: this.mapNavStatus(Number(posReport['NavigationalStatus'] ?? -1)),
          destination: this.sanitizeString(meta['Destination'] as string),
          timestamp: new Date(meta['time_utc'] as string || Date.now()),
        };
      }

      return null;
    } catch (err) {
      this.logger.warn(`AIS parse error: ${(err as Error).message}`);
      return null;
    }
  }

  /** MMSI valide : 9 chiffres, commence par 2-7 */
  private isValidMmsi(mmsi: number): boolean {
    return Number.isInteger(mmsi) && mmsi >= 200000000 && mmsi <= 799999999;
  }

  /** Coordonnées valides WGS84 */
  private isValidCoordinate(lat: number, lon: number): boolean {
    return (
      Number.isFinite(lat) &&
      Number.isFinite(lon) &&
      lat >= -90 && lat <= 90 &&
      lon >= -180 && lon <= 180 &&
      !(lat === 0 && lon === 0) // position invalide classique AIS
    );
  }

  /** Sanitize les strings pour éviter toute injection */
  private sanitizeString(str: string | undefined): string | undefined {
    if (!str) return undefined;
    return str.replace(/[^\w\s\-.,/()]/gi, '').trim().substring(0, 200);
  }

  private clamp(val: number, min: number, max: number): number {
    if (!Number.isFinite(val)) return 0;
    return Math.max(min, Math.min(max, val));
  }

  /** AIS navigation status codes → labels lisibles */
  private mapNavStatus(code: number): string {
    const map: Record<number, string> = {
      0: 'under way using engine',
      1: 'at anchor',
      2: 'not under command',
      3: 'restricted manoeuvrability',
      4: 'constrained by draught',
      5: 'moored',
      6: 'aground',
      7: 'engaged in fishing',
      8: 'under way sailing',
      14: 'ais-sart',
      15: 'not defined',
    };
    return map[code] ?? 'unknown';
  }
}
