import { AisParserService } from './ais-parser.service';

describe('AisParserService', () => {
  let parser: AisParserService;

  beforeEach(() => {
    parser = new AisParserService();
  });

  describe('parse', () => {
    const validMessage = {
      MessageType: 'PositionReport',
      MetaData: {
        MMSI: 636092553,
        ShipName: 'MSC ROSARIA',
        time_utc: '2026-04-10T14:30:00Z',
        Destination: 'LOME',
      },
      Message: {
        PositionReport: {
          Latitude: 6.13,
          Longitude: 1.28,
          Sog: 0.2,
          Cog: 180.5,
          TrueHeading: 179,
          NavigationalStatus: 5, // moored
        },
      },
    };

    it('should parse a valid PositionReport', () => {
      const result = parser.parse(validMessage);
      expect(result).not.toBeNull();
      expect(result.mmsi).toBe(636092553);
      expect(result.name).toBe('MSC ROSARIA');
      expect(result.lat).toBe(6.13);
      expect(result.lon).toBe(1.28);
      expect(result.speed).toBe(0.2);
      expect(result.navStatus).toBe('moored');
      expect(result.destination).toBe('LOME');
    });

    it('should reject null/undefined input', () => {
      expect(parser.parse(null)).toBeNull();
      expect(parser.parse(undefined)).toBeNull();
    });

    it('should reject non-PositionReport messages', () => {
      expect(parser.parse({ MessageType: 'StaticAtoN' })).toBeNull();
    });

    it('should reject invalid MMSI (too small)', () => {
      const msg = {
        ...validMessage,
        MetaData: { ...validMessage.MetaData, MMSI: 12345 },
      };
      expect(parser.parse(msg)).toBeNull();
    });

    it('should reject invalid MMSI (too large)', () => {
      const msg = {
        ...validMessage,
        MetaData: { ...validMessage.MetaData, MMSI: 900000000 },
      };
      expect(parser.parse(msg)).toBeNull();
    });

    it('should reject invalid coordinates (0,0)', () => {
      const msg = {
        ...validMessage,
        Message: {
          PositionReport: {
            ...validMessage.Message.PositionReport,
            Latitude: 0,
            Longitude: 0,
          },
        },
      };
      expect(parser.parse(msg)).toBeNull();
    });

    it('should reject coordinates out of range', () => {
      const msg = {
        ...validMessage,
        Message: {
          PositionReport: {
            ...validMessage.Message.PositionReport,
            Latitude: 91,
            Longitude: 1.28,
          },
        },
      };
      expect(parser.parse(msg)).toBeNull();
    });

    it('should clamp speed to valid range', () => {
      const msg = {
        ...validMessage,
        Message: {
          PositionReport: {
            ...validMessage.Message.PositionReport,
            Sog: 150, // > max 102.2
          },
        },
      };
      const result = parser.parse(msg);
      expect(result.speed).toBe(102.2);
    });

    it('should sanitize ship name (remove special chars)', () => {
      const msg = {
        ...validMessage,
        MetaData: {
          ...validMessage.MetaData,
          ShipName: 'MSC <script>alert(1)</script>',
        },
      };
      const result = parser.parse(msg);
      expect(result.name).not.toContain('<script>');
      expect(result.name).not.toContain('</script>');
    });

    it('should handle missing optional fields gracefully', () => {
      const msg = {
        MessageType: 'PositionReport',
        MetaData: {
          MMSI: 636092553,
          time_utc: '2026-04-10T14:30:00Z',
        },
        Message: {
          PositionReport: {
            Latitude: 6.13,
            Longitude: 1.28,
          },
        },
      };
      const result = parser.parse(msg);
      expect(result).not.toBeNull();
      expect(result.speed).toBe(0);
      expect(result.name).toBeUndefined();
      expect(result.destination).toBeUndefined();
    });

    it('should map navigation status codes correctly', () => {
      const statuses = [
        { code: 0, expected: 'under way using engine' },
        { code: 1, expected: 'at anchor' },
        { code: 5, expected: 'moored' },
        { code: 99, expected: 'unknown' },
      ];

      for (const { code, expected } of statuses) {
        const msg = {
          ...validMessage,
          Message: {
            PositionReport: {
              ...validMessage.Message.PositionReport,
              NavigationalStatus: code,
            },
          },
        };
        const result = parser.parse(msg);
        expect(result.navStatus).toBe(expected);
      }
    });
  });
});
