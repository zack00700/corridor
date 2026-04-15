import {
  MessageParserService,
  CommandType,
  RoadStatus,
} from './message-parser.service';

describe('MessageParserService', () => {
  let parser: MessageParserService;

  beforeEach(() => {
    parser = new MessageParserService();
  });

  // ─── CHECKPOINT ──────────────────────────────────────────────
  describe('CK (Checkpoint)', () => {
    it('should parse basic checkpoint', () => {
      const r = parser.parse('CK Cinkansé 45');
      expect(r.type).toBe(CommandType.CHECKPOINT);
      expect(r.location).toBe('Cinkansé');
      expect(r.waitTimeMin).toBe(45);
    });

    it('should parse checkpoint with comment', () => {
      const r = parser.parse('CK Atakpame 30 embouteillage camions');
      expect(r.type).toBe(CommandType.CHECKPOINT);
      expect(r.location).toBe('Atakpamé');
      expect(r.waitTimeMin).toBe(30);
      expect(r.description).toBe('embouteillage camions');
    });

    it('should resolve alias "ckanse" to Cinkansé', () => {
      const r = parser.parse('CK ckanse 60');
      expect(r.location).toBe('Cinkansé');
    });

    it('should handle lowercase command', () => {
      const r = parser.parse('ck sokode 20');
      expect(r.type).toBe(CommandType.CHECKPOINT);
      expect(r.location).toBe('Sokodé');
    });

    it('should handle missing time', () => {
      const r = parser.parse('CK Kara');
      expect(r.type).toBe(CommandType.CHECKPOINT);
      expect(r.location).toBe('Kara');
      expect(r.waitTimeMin).toBeUndefined();
    });

    it('should handle time with suffix "min"', () => {
      const r = parser.parse('CK Dapaong 90min');
      expect(r.waitTimeMin).toBe(90);
    });
  });

  // ─── BORDER ─────────────────────────────────────────────────
  describe('FR (Frontière)', () => {
    it('should parse border report', () => {
      const r = parser.parse('FR Cinkansé 120');
      expect(r.type).toBe(CommandType.BORDER);
      expect(r.location).toBe('Cinkansé');
      expect(r.waitTimeMin).toBe(120);
    });

    it('should parse border with alias "paga"', () => {
      const r = parser.parse('FR paga 45');
      expect(r.location).toBe('Paga');
    });
  });

  // ─── ROAD ───────────────────────────────────────────────────
  describe('RD (Route)', () => {
    it('should parse road OK', () => {
      const r = parser.parse('RD Tsevie OK');
      expect(r.type).toBe(CommandType.ROAD);
      expect(r.location).toBe('Tsévié');
      expect(r.roadStatus).toBe(RoadStatus.OK);
    });

    it('should parse road LENT', () => {
      const r = parser.parse('RD Sokode LENT');
      expect(r.roadStatus).toBe(RoadStatus.SLOW);
    });

    it('should parse road BLOQUE', () => {
      const r = parser.parse('RD Atakpame BLOQUE');
      expect(r.roadStatus).toBe(RoadStatus.BLOCKED);
    });

    it('should handle English variant BLOCKED', () => {
      const r = parser.parse('RD Kara BLOCKED');
      expect(r.roadStatus).toBe(RoadStatus.BLOCKED);
    });

    it('should default to OK for unknown status', () => {
      const r = parser.parse('RD Lomé');
      expect(r.roadStatus).toBe(RoadStatus.OK);
    });
  });

  // ─── PORT EXIT ──────────────────────────────────────────────
  describe('SORTIE (Port Exit)', () => {
    it('should parse container number + terminal', () => {
      const r = parser.parse('SORTIE TEMU2345678 LCT');
      expect(r.type).toBe(CommandType.PORT_EXIT);
      expect(r.containerNumber).toBe('TEMU2345678');
      expect(r.terminal).toBe('LCT');
    });

    it('should reject invalid container number', () => {
      const r = parser.parse('SORTIE ABC123 LCT');
      expect(r.containerNumber).toBeUndefined();
    });

    it('should resolve terminal alias "mps"', () => {
      const r = parser.parse('SORTIE MSCU7654321 mps');
      expect(r.terminal).toBe('MPS Terminal 3');
    });
  });

  // ─── SECURITY ───────────────────────────────────────────────
  describe('SEC (Sécurité)', () => {
    it('should parse security alert', () => {
      const r = parser.parse('SEC Dapaong braquage sur la route');
      expect(r.type).toBe(CommandType.SECURITY);
      expect(r.location).toBe('Dapaong');
      expect(r.description).toBe('braquage sur la route');
    });

    it('should handle security without description', () => {
      const r = parser.parse('SEC Kara');
      expect(r.type).toBe(CommandType.SECURITY);
      expect(r.location).toBe('Kara');
      expect(r.description).toBeUndefined();
    });
  });

  // ─── STATUS ─────────────────────────────────────────────────
  describe('STATUT (Status)', () => {
    it('should parse status request', () => {
      const r = parser.parse('STATUT LOME-OUAGA');
      expect(r.type).toBe(CommandType.STATUS);
      expect(r.corridorCode).toBe('COR-01');
    });

    it('should accept French variant', () => {
      const r = parser.parse('STATUT cotonou-niamey');
      expect(r.corridorCode).toBe('COR-05');
    });

    it('should accept English variant', () => {
      const r = parser.parse('STATUS COR-01');
      expect(r.type).toBe(CommandType.STATUS);
      expect(r.corridorCode).toBe('COR-01');
    });

    it('should return undefined for unknown corridor', () => {
      const r = parser.parse('STATUT paris-london');
      expect(r.corridorCode).toBeUndefined();
    });
  });

  // ─── SUBSCRIBE/UNSUBSCRIBE ──────────────────────────────────
  describe('START/STOP', () => {
    it('should parse START with corridor', () => {
      const r = parser.parse('START LOME-OUAGA');
      expect(r.type).toBe(CommandType.SUBSCRIBE);
      expect(r.corridorCode).toBe('COR-01');
    });

    it('should parse START with corridor code', () => {
      const r = parser.parse('START COR-03');
      expect(r.corridorCode).toBe('COR-03');
    });

    it('should parse STOP', () => {
      const r = parser.parse('STOP');
      expect(r.type).toBe(CommandType.UNSUBSCRIBE);
    });
  });

  // ─── LOCATION ───────────────────────────────────────────────
  describe('parseLocation', () => {
    it('should parse valid GPS coordinates', () => {
      const r = parser.parseLocation(11.1, 0.017);
      expect(r.type).toBe(CommandType.LOCATION);
      expect(r.latitude).toBe(11.1);
      expect(r.longitude).toBe(0.017);
    });

    it('should merge location with text command', () => {
      const r = parser.parseLocation(11.1, 0.017, 'CK Cinkansé 45');
      expect(r.type).toBe(CommandType.CHECKPOINT);
      expect(r.latitude).toBe(11.1);
      expect(r.longitude).toBe(0.017);
      expect(r.location).toBe('Cinkansé');
    });

    it('should reject invalid coordinates', () => {
      const r = parser.parseLocation(91, 0);
      expect(r.type).toBe(CommandType.UNKNOWN);
    });

    it('should reject NaN coordinates', () => {
      const r = parser.parseLocation(NaN, 0.017);
      expect(r.type).toBe(CommandType.UNKNOWN);
    });
  });

  // ─── SANITIZATION ──────────────────────────────────────────
  describe('sanitization', () => {
    it('should return UNKNOWN for empty string', () => {
      const r = parser.parse('');
      expect(r.type).toBe(CommandType.UNKNOWN);
    });

    it('should return UNKNOWN for null-like input', () => {
      const r = parser.parse(null as any);
      expect(r.type).toBe(CommandType.UNKNOWN);
    });

    it('should truncate very long messages', () => {
      const long = 'CK Lomé 30 ' + 'a'.repeat(1000);
      const r = parser.parse(long);
      expect(r.type).toBe(CommandType.CHECKPOINT);
      expect(r.raw.length).toBeLessThanOrEqual(500);
    });

    it('should strip control characters', () => {
      const r = parser.parse('CK\x00 Lomé\x07 30');
      expect(r.type).toBe(CommandType.CHECKPOINT);
      expect(r.location).toBe('Lomé');
    });

    it('should return UNKNOWN for unrecognized command', () => {
      const r = parser.parse('HELLO world');
      expect(r.type).toBe(CommandType.UNKNOWN);
    });
  });

  // ─── Messages terrain réels (FR/EN, abréviations, fautes) ──
  describe('real-world messages', () => {
    it('should handle "ck ouaga 0" (no wait)', () => {
      const r = parser.parse('ck ouaga 0');
      expect(r.type).toBe(CommandType.CHECKPOINT);
      expect(r.location).toBe('Ouagadougou');
      expect(r.waitTimeMin).toBe(0);
    });

    it('should handle "FR ckanse 180 trop long"', () => {
      const r = parser.parse('FR ckanse 180 trop long');
      expect(r.type).toBe(CommandType.BORDER);
      expect(r.location).toBe('Cinkansé');
      expect(r.waitTimeMin).toBe(180);
    });

    it('should handle "rd bobo lent" (alias Bobo-Dioulasso)', () => {
      const r = parser.parse('rd bobo lent');
      expect(r.type).toBe(CommandType.ROAD);
      expect(r.location).toBe('Bobo-Dioulasso');
      expect(r.roadStatus).toBe(RoadStatus.SLOW);
    });

    it('should handle "SORTIE CMAU4567890 tc2"', () => {
      const r = parser.parse('SORTIE CMAU4567890 tc2');
      expect(r.containerNumber).toBe('CMAU4567890');
      expect(r.terminal).toBe('TC2');
    });

    it('should handle "sec ferke route dangereuse la nuit"', () => {
      const r = parser.parse('sec ferke route dangereuse la nuit');
      expect(r.type).toBe(CommandType.SECURITY);
      expect(r.location).toBe('Ferkessédougou');
      expect(r.description).toBe('route dangereuse la nuit');
    });

    it('should handle "START tema-ouaga"', () => {
      const r = parser.parse('START tema-ouaga');
      expect(r.corridorCode).toBe('COR-02');
    });

    it('should handle "statut dakar-bamako"', () => {
      const r = parser.parse('statut dakar-bamako');
      expect(r.corridorCode).toBe('COR-07');
    });
  });
});
