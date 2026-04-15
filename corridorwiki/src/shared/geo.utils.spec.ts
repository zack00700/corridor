import { createPoint, createPolygon, haversineKm, nmToKm } from './geo.utils';

describe('Geo Utils', () => {
  describe('createPoint', () => {
    it('should create GeoJSON point with lon,lat order', () => {
      const point = createPoint(6.13, 1.28) as { type: string; coordinates: number[] };
      expect(point.type).toBe('Point');
      expect(point.coordinates).toEqual([1.28, 6.13]); // GeoJSON = [lon, lat]
    });
  });

  describe('createPolygon', () => {
    it('should create closed polygon', () => {
      const poly = createPolygon([
        [1.0, 6.0], [2.0, 6.0], [2.0, 7.0], [1.0, 7.0],
      ]) as { type: string; coordinates: number[][][] };
      expect(poly.type).toBe('Polygon');
      // Doit fermer le polygone
      const ring = poly.coordinates[0];
      expect(ring[0]).toEqual(ring[ring.length - 1]);
      expect(ring.length).toBe(5);
    });

    it('should not double-close already closed polygon', () => {
      const poly = createPolygon([
        [1.0, 6.0], [2.0, 6.0], [2.0, 7.0], [1.0, 7.0], [1.0, 6.0],
      ]) as { type: string; coordinates: number[][][] };
      expect(poly.coordinates[0].length).toBe(5);
    });
  });

  describe('haversineKm', () => {
    it('should compute distance Lomé → Ouagadougou (~900-1000 km)', () => {
      const d = haversineKm(6.1319, 1.2855, 12.3714, -1.5197);
      expect(d).toBeGreaterThan(700);
      expect(d).toBeLessThan(1000);
    });

    it('should return 0 for same point', () => {
      expect(haversineKm(6.13, 1.28, 6.13, 1.28)).toBe(0);
    });

    it('should compute distance Lomé → Cinkansé (~550-600 km)', () => {
      const d = haversineKm(6.1319, 1.2855, 11.1000, 0.0167);
      expect(d).toBeGreaterThan(500);
      expect(d).toBeLessThan(700);
    });
  });

  describe('nmToKm', () => {
    it('should convert nautical miles to km', () => {
      expect(nmToKm(1)).toBeCloseTo(1.852);
      expect(nmToKm(5)).toBeCloseTo(9.26);
    });
  });
});
