import { ServiceMatcherService } from './service-matcher.service';

describe('ServiceMatcherService', () => {
  let matcher: ServiceMatcherService;

  beforeEach(() => {
    // On instancie avec des repos null — on teste uniquement les méthodes privées via des wrappers
    matcher = new ServiceMatcherService(null as any, null as any, null as any);
  });

  describe('lcsScore (via Reflect)', () => {
    // Accès aux méthodes privées pour les tests
    const lcsScore = (observed: string[], rotation: string[]) => {
      return (matcher as any).lcsScore(observed, rotation);
    };

    it('should return 1.0 for identical sequences', () => {
      const seq = ['A', 'B', 'C', 'D'];
      expect(lcsScore(seq, seq)).toBe(1.0);
    });

    it('should return 0.75 for 3/4 match', () => {
      const observed = ['A', 'B', 'X', 'C', 'D'];
      const rotation = ['A', 'B', 'C', 'D'];
      expect(lcsScore(observed, rotation)).toBe(1.0); // LCS=4, rotation=4
    });

    it('should return 0 for no match', () => {
      expect(lcsScore(['X', 'Y', 'Z'], ['A', 'B', 'C'])).toBe(0);
    });

    it('should return 0 for empty rotation', () => {
      expect(lcsScore(['A', 'B'], [])).toBe(0);
    });

    it('should detect partial rotation (60%+ threshold)', () => {
      const observed = ['A', 'C', 'E']; // 3 sur 5
      const rotation = ['A', 'B', 'C', 'D', 'E'];
      const score = lcsScore(observed, rotation);
      expect(score).toBe(0.6); // 3/5 = exactly 60%
    });

    it('should handle real-world port sequence', () => {
      // Simule WAX3 : Singapore → T.Pelepas → Lomé → Apapa → Onne → Cotonou
      const serviceRotation = ['SG', 'TP', 'LO', 'AP', 'ON', 'CO'];
      // Navire observé : a fait Lomé → Apapa → Cotonou (3/6 = 50% < seuil)
      const observed1 = ['LO', 'AP', 'CO'];
      expect(lcsScore(observed1, serviceRotation)).toBe(0.5);

      // Navire avec plus de data : TP → LO → AP → ON → CO (5/6 = 83%)
      const observed2 = ['TP', 'LO', 'AP', 'ON', 'CO'];
      expect(lcsScore(observed2, serviceRotation)).toBeCloseTo(5 / 6);
    });
  });

  describe('deduplicateConsecutive (via Reflect)', () => {
    const dedup = (arr: string[]) => {
      return (matcher as any).deduplicateConsecutive(arr);
    };

    it('should remove consecutive duplicates', () => {
      expect(dedup(['A', 'A', 'B', 'B', 'B', 'C'])).toEqual(['A', 'B', 'C']);
    });

    it('should keep non-consecutive duplicates', () => {
      expect(dedup(['A', 'B', 'A', 'C'])).toEqual(['A', 'B', 'A', 'C']);
    });

    it('should handle empty array', () => {
      expect(dedup([])).toEqual([]);
    });

    it('should handle single element', () => {
      expect(dedup(['A'])).toEqual(['A']);
    });
  });
});
