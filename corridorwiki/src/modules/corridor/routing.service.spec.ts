import { RoutingService } from './routing.service';

describe('RoutingService', () => {
  let service: RoutingService;

  beforeEach(() => {
    service = new RoutingService(
      { get: () => 'http://localhost:5000' } as any,
      null as any,
      null as any,
    );
  });

  describe('haversine', () => {
    const haversine = (a: [number, number], b: [number, number]) => {
      return (service as any).haversine(a, b);
    };

    it('should compute distance Lomé → Cinkansé (~560 km)', () => {
      const d = haversine([6.1319, 1.2855], [11.1, 0.0167]);
      expect(d).toBeGreaterThan(500);
      expect(d).toBeLessThan(650);
    });

    it('should return 0 for same point', () => {
      expect(haversine([6.13, 1.28], [6.13, 1.28])).toBeCloseTo(0, 1);
    });

    it('should compute distance Lomé → Ouaga (~710 km line)', () => {
      const d = haversine([6.1319, 1.2855], [12.3714, -1.5197]);
      expect(d).toBeGreaterThan(650);
      expect(d).toBeLessThan(800);
    });
  });

  describe('extractCoords', () => {
    const extract = (wp: any) => {
      return (service as any).extractCoords(wp);
    };

    it('should extract [lat, lon] from GeoJSON point', () => {
      const wp = {
        position: { type: 'Point', coordinates: [1.2855, 6.1319] },
      };
      expect(extract(wp)).toEqual([6.1319, 1.2855]);
    });

    it('should return [0,0] for missing coordinates', () => {
      expect(extract({ position: {} })).toEqual([0, 0]);
    });
  });

  describe('toGeoJSON', () => {
    const toGeoJSON = (corridor: any, waypoints: any[], segments: any[]) => {
      return (service as any).toGeoJSON(corridor, waypoints, segments);
    };

    it('should create valid GeoJSON FeatureCollection', () => {
      const result = toGeoJSON(
        { code: 'COR-01', name: 'Test' },
        [
          { name: 'A', country_code: 'TG', is_border: false, position: { coordinates: [1, 6] } },
          { name: 'B', country_code: 'BF', is_border: true, position: { coordinates: [0, 11] } },
        ],
        [
          { from: 'A', to: 'B', distanceKm: 500, durationMin: 480, geometry: [[6, 1], [11, 0]] },
        ],
      );

      expect(result.type).toBe('FeatureCollection');
      expect(result.features).toHaveLength(3); // 1 segment + 2 waypoints
      expect(result.features[0].geometry.type).toBe('LineString');
      expect(result.features[1].geometry.type).toBe('Point');
      expect(result.features[2].properties.isBorder).toBe(true);
    });
  });
});
