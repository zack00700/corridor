import { IndicatorService } from './indicator.service';

describe('IndicatorService', () => {
  let service: IndicatorService;

  beforeEach(() => {
    // On teste les méthodes de calcul via des accesseurs privés
    service = new IndicatorService(
      null as any,
      null as any,
      null as any,
      null as any,
    );
  });

  describe('calculateCongestionScore', () => {
    const calcScore = (avgWaitMin: number, normalTimeH: number) => {
      return (service as any).calculateCongestionScore(avgWaitMin, normalTimeH);
    };

    it('should return 100 (normal) when no wait time', () => {
      expect(calcScore(0, 2)).toBe(100);
    });

    it('should return > 100 when wait exceeds normal', () => {
      // 30 min wait sur un segment de 1h normal → (30/60)*100 + 100 = 150
      expect(calcScore(30, 1)).toBe(150);
    });

    it('should return > 180 (red) for heavy congestion', () => {
      // 120 min wait sur segment de 1h → (120/60)*100 + 100 = 300
      expect(calcScore(120, 1)).toBe(300);
    });

    it('should handle 0 normal time gracefully', () => {
      expect(calcScore(30, 0)).toBe(0);
    });

    it('should compute correctly for 2h segment with 45min wait', () => {
      // (45/120)*100 + 100 = 137.5
      const score = calcScore(45, 2);
      expect(score).toBeCloseTo(137.5, 1);
    });
  });

  describe('calculateAvgWaitTime', () => {
    const calcAvg = (reports: Array<{ wait_time_min: number | null }>) => {
      return (service as any).calculateAvgWaitTime(reports);
    };

    it('should return 0 for empty reports', () => {
      expect(calcAvg([])).toBe(0);
    });

    it('should return 0 for reports without wait time', () => {
      expect(calcAvg([{ wait_time_min: null }, { wait_time_min: null }])).toBe(0);
    });

    it('should calculate average correctly', () => {
      expect(
        calcAvg([
          { wait_time_min: 30 },
          { wait_time_min: 60 },
          { wait_time_min: 90 },
        ]),
      ).toBe(60);
    });

    it('should ignore null wait times in average', () => {
      expect(
        calcAvg([
          { wait_time_min: 30 },
          { wait_time_min: null },
          { wait_time_min: 90 },
        ]),
      ).toBe(60);
    });
  });

  describe('scoreToColor', () => {
    const toColor = (score: number, count: number) => {
      return (service as any).scoreToColor(score, count);
    };

    it('should return gray with less than 2 reports', () => {
      expect(toColor(200, 1)).toBe('gray');
      expect(toColor(100, 0)).toBe('gray');
    });

    it('should return green for score < 120', () => {
      expect(toColor(100, 5)).toBe('green');
      expect(toColor(119, 3)).toBe('green');
    });

    it('should return orange for 120 <= score < 180', () => {
      expect(toColor(120, 5)).toBe('orange');
      expect(toColor(150, 3)).toBe('orange');
      expect(toColor(179, 2)).toBe('orange');
    });

    it('should return red for score >= 180', () => {
      expect(toColor(180, 5)).toBe('red');
      expect(toColor(300, 3)).toBe('red');
    });
  });

  describe('getNormalTime', () => {
    const getTime = (code: string, from: string, to: string) => {
      return (service as any).getNormalTime(code, from, to);
    };

    it('should return correct time for COR-01 segments', () => {
      expect(getTime('COR-01', 'Lomé (Port)', 'Tsévié')).toBe(1.0);
      expect(getTime('COR-01', 'Tsévié', 'Atakpamé')).toBe(2.5);
      expect(getTime('COR-01', 'Dapaong', 'Cinkansé')).toBe(1.0);
    });

    it('should return fallback 2h for unknown corridor', () => {
      expect(getTime('COR-99', 'A', 'B')).toBe(2.0);
    });

    it('should return fallback 2h for unknown segment', () => {
      expect(getTime('COR-01', 'Unknown', 'Place')).toBe(2.0);
    });
  });

  describe('simplifyName', () => {
    const simplify = (name: string) => {
      return (service as any).simplifyName(name);
    };

    it('should remove parenthetical content', () => {
      expect(simplify('Lomé (Port)')).toBe('Lomé');
    });

    it('should remove "Port de" prefix', () => {
      expect(simplify('Port de Lomé')).toBe('Lomé');
    });

    it('should leave simple names unchanged', () => {
      expect(simplify('Cinkansé')).toBe('Cinkansé');
    });
  });
});
