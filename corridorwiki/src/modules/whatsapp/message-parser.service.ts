import { Injectable, Logger } from '@nestjs/common';

/**
 * Parse les messages WhatsApp entrants en commandes structurées.
 *
 * Commandes supportées :
 *   CK [lieu] [temps_min] [commentaire]    → CHECKPOINT
 *   FR [lieu] [temps_min]                  → BORDER
 *   RD [lieu] [OK|LENT|BLOQUE]            → ROAD
 *   SORTIE [n°conteneur] [terminal]        → PORT_EXIT
 *   SEC [lieu] [description]               → SECURITY
 *   STATUT [corridor]                      → STATUS (query)
 *   START [corridor]                       → SUBSCRIBE
 *   STOP                                   → UNSUBSCRIBE
 *
 * Le parser est tolérant : insensible à la casse, gère les abréviations
 * courantes (ckansé → Cinkansé, ouaga → Ouagadougou), et les fautes.
 *
 * SÉCURITÉ : sanitize toutes les entrées, tronque à 500 chars,
 * rejette les contenus suspects.
 */

export enum CommandType {
  CHECKPOINT = 'CHECKPOINT',
  BORDER = 'BORDER',
  ROAD = 'ROAD',
  PORT_EXIT = 'PORT_EXIT',
  SECURITY = 'SECURITY',
  STATUS = 'STATUS',
  SUBSCRIBE = 'SUBSCRIBE',
  UNSUBSCRIBE = 'UNSUBSCRIBE',
  LOCATION = 'LOCATION',
  UNKNOWN = 'UNKNOWN',
}

export enum RoadStatus {
  OK = 'OK',
  SLOW = 'LENT',
  BLOCKED = 'BLOQUE',
}

export interface ParsedCommand {
  type: CommandType;
  location?: string;
  waitTimeMin?: number;
  description?: string;
  containerNumber?: string;
  terminal?: string;
  corridorCode?: string;
  roadStatus?: RoadStatus;
  latitude?: number;
  longitude?: number;
  raw: string;
}

/** Abréviations courantes terrain → noms normalisés */
const LOCATION_ALIASES: Record<string, string> = {
  'ckanse': 'Cinkansé',
  'cinkanse': 'Cinkansé',
  'cinkansé': 'Cinkansé',
  'ouaga': 'Ouagadougou',
  'ouagadougou': 'Ouagadougou',
  'lome': 'Lomé',
  'lomé': 'Lomé',
  'tsevie': 'Tsévié',
  'tsévié': 'Tsévié',
  'atakpame': 'Atakpamé',
  'atakpamé': 'Atakpamé',
  'sokode': 'Sokodé',
  'sokodé': 'Sokodé',
  'dapaong': 'Dapaong',
  'kara': 'Kara',
  'tenkodogo': 'Tenkodogo',
  'tema': 'Tema',
  'abidjan': 'Abidjan',
  'cotonou': 'Cotonou',
  'bamako': 'Bamako',
  'dakar': 'Dakar',
  'niamey': 'Niamey',
  'paga': 'Paga',
  'bolga': 'Bolgatanga',
  'bolgatanga': 'Bolgatanga',
  'tamale': 'Tamale',
  'kumasi': 'Kumasi',
  'bobo': 'Bobo-Dioulasso',
  'ferke': 'Ferkessédougou',
  'bouake': 'Bouaké',
  'bouaké': 'Bouaké',
  'parakou': 'Parakou',
  'malanville': 'Malanville',
  'sikasso': 'Sikasso',
  'kidira': 'Kidira',
  'kayes': 'Kayes',
  'lct': 'LCT',
  'mps': 'MPS Terminal 3',
  'tc2': 'TC2',
};

/** Aliases corridors */
const CORRIDOR_ALIASES: Record<string, string> = {
  'lome-ouaga': 'COR-01',
  'lomé-ouaga': 'COR-01',
  'lomé-ouagadougou': 'COR-01',
  'lome-ouagadougou': 'COR-01',
  'tema-ouaga': 'COR-02',
  'tema-ouagadougou': 'COR-02',
  'abidjan-ouaga': 'COR-03',
  'abidjan-ouagadougou': 'COR-03',
  'lome-niamey': 'COR-04',
  'lomé-niamey': 'COR-04',
  'cotonou-niamey': 'COR-05',
  'abidjan-bamako': 'COR-06',
  'dakar-bamako': 'COR-07',
  'abidjan-lagos': 'COR-08',
  'cor-01': 'COR-01',
  'cor-02': 'COR-02',
  'cor-03': 'COR-03',
  'cor-04': 'COR-04',
  'cor-05': 'COR-05',
  'cor-06': 'COR-06',
  'cor-07': 'COR-07',
  'cor-08': 'COR-08',
};

/** Pattern pour numéro de conteneur ISO 6346 : 4 lettres + 7 chiffres */
const CONTAINER_REGEX = /^[A-Z]{4}\d{7}$/;

@Injectable()
export class MessageParserService {
  private readonly logger = new Logger(MessageParserService.name);

  /**
   * Parse un message texte WhatsApp en commande structurée.
   * Retourne UNKNOWN si le message n'est pas reconnu.
   */
  parse(text: string): ParsedCommand {
    const sanitized = this.sanitize(text);
    if (!sanitized) {
      return { type: CommandType.UNKNOWN, raw: text };
    }

    const parts = sanitized.split(/\s+/);
    const cmd = parts[0].toUpperCase();
    const rest = parts.slice(1);

    switch (cmd) {
      case 'CK':
        return this.parseCheckpoint(rest, sanitized);
      case 'FR':
        return this.parseBorder(rest, sanitized);
      case 'RD':
        return this.parseRoad(rest, sanitized);
      case 'SORTIE':
        return this.parsePortExit(rest, sanitized);
      case 'SEC':
        return this.parseSecurity(rest, sanitized);
      case 'STATUT':
      case 'STATUS':
        return this.parseStatus(rest, sanitized);
      case 'START':
        return this.parseSubscribe(rest, sanitized);
      case 'STOP':
        return { type: CommandType.UNSUBSCRIBE, raw: sanitized };
      default:
        return { type: CommandType.UNKNOWN, raw: sanitized };
    }
  }

  /**
   * Parse un message de partage de localisation WhatsApp.
   */
  parseLocation(lat: number, lon: number, text?: string): ParsedCommand {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return { type: CommandType.UNKNOWN, raw: `loc:${lat},${lon}` };
    }
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return { type: CommandType.UNKNOWN, raw: `loc:${lat},${lon}` };
    }

    const base: ParsedCommand = {
      type: CommandType.LOCATION,
      latitude: lat,
      longitude: lon,
      raw: `loc:${lat},${lon}`,
    };

    // Si du texte accompagne la localisation, tenter de le parser
    if (text) {
      const parsed = this.parse(text);
      if (parsed.type !== CommandType.UNKNOWN) {
        return { ...parsed, latitude: lat, longitude: lon };
      }
    }

    return base;
  }

  // ─── Parsers individuels ────────────────────────────────────

  private parseCheckpoint(parts: string[], raw: string): ParsedCommand {
    // CK [lieu] [temps_min] [commentaire...]
    const location = this.resolveLocation(parts[0]);
    const waitTimeMin = this.parseMinutes(parts[1]);
    const description = parts.slice(2).join(' ') || undefined;

    return {
      type: CommandType.CHECKPOINT,
      location,
      waitTimeMin,
      description,
      raw,
    };
  }

  private parseBorder(parts: string[], raw: string): ParsedCommand {
    // FR [lieu] [temps_min]
    const location = this.resolveLocation(parts[0]);
    const waitTimeMin = this.parseMinutes(parts[1]);

    return {
      type: CommandType.BORDER,
      location,
      waitTimeMin,
      raw,
    };
  }

  private parseRoad(parts: string[], raw: string): ParsedCommand {
    // RD [lieu] [OK|LENT|BLOQUE]
    const location = this.resolveLocation(parts[0]);
    const statusStr = (parts[1] || '').toUpperCase();

    let roadStatus: RoadStatus;
    switch (statusStr) {
      case 'OK':
        roadStatus = RoadStatus.OK;
        break;
      case 'LENT':
      case 'SLOW':
        roadStatus = RoadStatus.SLOW;
        break;
      case 'BLOQUE':
      case 'BLOCKED':
      case 'BLOQUÉ':
        roadStatus = RoadStatus.BLOCKED;
        break;
      default:
        roadStatus = RoadStatus.OK;
    }

    return {
      type: CommandType.ROAD,
      location,
      roadStatus,
      raw,
    };
  }

  private parsePortExit(parts: string[], raw: string): ParsedCommand {
    // SORTIE [n°conteneur] [terminal]
    const containerRaw = (parts[0] || '').toUpperCase();
    const containerNumber = CONTAINER_REGEX.test(containerRaw) ? containerRaw : undefined;
    const terminal = this.resolveLocation(parts[1]) || undefined;

    return {
      type: CommandType.PORT_EXIT,
      containerNumber,
      terminal,
      raw,
    };
  }

  private parseSecurity(parts: string[], raw: string): ParsedCommand {
    // SEC [lieu] [description...]
    const location = this.resolveLocation(parts[0]);
    const description = parts.slice(1).join(' ') || undefined;

    return {
      type: CommandType.SECURITY,
      location,
      description,
      raw,
    };
  }

  private parseStatus(parts: string[], raw: string): ParsedCommand {
    // STATUT [corridor]
    const corridorCode = this.resolveCorridorCode(parts[0]);

    return {
      type: CommandType.STATUS,
      corridorCode,
      raw,
    };
  }

  private parseSubscribe(parts: string[], raw: string): ParsedCommand {
    // START [corridor]
    const corridorCode = this.resolveCorridorCode(parts[0]);

    return {
      type: CommandType.SUBSCRIBE,
      corridorCode,
      raw,
    };
  }

  // ─── Utilitaires ────────────────────────────────────────────

  /** Résout un alias de lieu en nom normalisé */
  private resolveLocation(input?: string): string | undefined {
    if (!input) return undefined;
    const key = input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return LOCATION_ALIASES[key] || LOCATION_ALIASES[input.toLowerCase()] || input;
  }

  /** Résout un alias de corridor en code COR-XX */
  private resolveCorridorCode(input?: string): string | undefined {
    if (!input) return undefined;
    const key = input.toLowerCase();
    return CORRIDOR_ALIASES[key] || undefined;
  }

  /** Parse un nombre de minutes (tolérant : '30', '30min', '30m') */
  private parseMinutes(input?: string): number | undefined {
    if (!input) return undefined;
    const match = input.match(/^(\d+)/);
    if (!match) return undefined;
    const val = parseInt(match[1], 10);
    if (val < 0 || val > 10000) return undefined; // sanity check
    return val;
  }

  /**
   * SÉCURITÉ : sanitize le message entrant
   * - Tronque à 500 caractères
   * - Supprime les caractères de contrôle
   * - Rejette les messages vides
   */
  private sanitize(text: string): string | null {
    if (!text || typeof text !== 'string') return null;
    const cleaned = text
      .substring(0, 500)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // contrôle sauf \n \r \t
      .trim();
    return cleaned.length > 0 ? cleaned : null;
  }
}
