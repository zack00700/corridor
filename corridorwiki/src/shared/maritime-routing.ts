/**
 * Maritime routing — Searoute engine + AIS trace fallback.
 *
 * Strategy:
 * 1. If real AIS traces exist for a port pair → use them (most accurate)
 * 2. Otherwise → Searoute.js (open-source maritime graph, contours continents)
 * 3. Results are cached in memory (route doesn't change often)
 *
 * Searoute generates realistic maritime polylines using a pre-built
 * sea-lane graph (Dijkstra shortest path). No API calls, no cost.
 */

// eslint-disable-next-line @typescript-eslint/no-var-requires
const searoute = require('searoute-js');

type LatLon = [number, number]; // [lat, lon]

/* ─── In-memory route cache ──────────────────────────────── */

const routeCache = new Map<string, LatLon[]>();

function cacheKey(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
): string {
  // Round to 2 decimals to group nearby ports
  return `${fromLat.toFixed(2)},${fromLon.toFixed(2)}→${toLat.toFixed(2)},${toLon.toFixed(2)}`;
}

/* ─── AIS trace store ────────────────────────────────────── */

/**
 * Store for real AIS traces between port pairs.
 * Populated externally (e.g. from accumulated vessel positions).
 * Key format: "fromLat,fromLon→toLat,toLon" (rounded to 2 decimals)
 */
const aisTraceStore = new Map<string, LatLon[]>();

/**
 * Register a real AIS trace for a port pair.
 * Called externally when enough GPS positions have been accumulated
 * for a vessel traveling between two ports.
 */
export function registerAisTrace(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
  trace: LatLon[],
): void {
  const key = cacheKey(fromLat, fromLon, toLat, toLon);
  aisTraceStore.set(key, trace);
  // Invalidate route cache for this pair
  routeCache.delete(key);
}

/* ─── Known port locations (fallback resolution) ─────────── */

const PORT_LOCATIONS: Record<string, LatLon> = {
  'shanghai': [31.23, 121.47],
  'singapore': [1.26, 103.85],
  'tanjung pelepas': [1.36, 103.55],
  'colombo': [6.93, 79.84],
  'mumbai': [18.93, 72.83],
  'genoa': [44.41, 8.93],
  'malta': [35.9, 14.51],
  'algeciras': [36.13, -5.44],
  'barcelona': [41.35, 2.17],
  'marseille': [43.3, 5.37],
  'valencia': [39.46, -0.33],
  'le havre': [49.48, 0.11],
  'antwerp': [51.23, 4.42],
  'hamburg': [53.55, 9.97],
  'algiers': [36.75, 3.06],
  'casablanca': [33.6, -7.62],
  'tanger med': [35.89, -5.5],
  'santos': [-23.96, -46.30],
  'buenos aires': [-34.60, -58.37],
  'jeddah': [21.49, 39.17],
  'haifa': [32.82, 35.0],
  'port said': [31.26, 32.31],
  'port elizabeth': [-33.76, 25.63],
  'cape town': [-33.92, 18.42],
  'durban': [-29.87, 31.05],
  'maputo': [-25.97, 32.57],
  'beira': [-19.84, 34.87],
  'dar es salaam': [-6.82, 39.29],
  'mombasa': [-4.04, 39.67],
  'djibouti': [11.59, 43.15],
  'kribi': [2.94, 9.91],
  'san pedro': [4.75, -6.64],
  'conakry': [9.51, -13.71],
  'freetown': [8.49, -13.23],
  'nouakchott': [18.09, -15.98],
  'walvis bay': [-22.95, 14.51],
  'nacala': [-14.54, 40.69],
  'toamasina': [-18.15, 49.39],
  'port louis': [-20.16, 57.50],
  'salalah': [16.94, 53.99],
  'jebel ali': [25.01, 55.06],
  'khor fakkan': [25.35, 56.36],
  'nhava sheva': [18.95, 72.95],
  'mundra': [22.74, 69.72],
  'pipavav': [20.91, 71.53],
  'port klang': [2.99, 101.39],
  'ningbo': [29.87, 121.88],
  'busan': [35.10, 129.04],
  'kaohsiung': [22.61, 120.29],
  'felixstowe': [51.96, 1.30],
  'rotterdam': [51.95, 4.13],
  'piraeus': [37.94, 23.64],
  'gioia tauro': [38.43, 15.89],
};

/* ─── Searoute wrapper ───────────────────────────────────── */

/**
 * Get maritime route between two points using Searoute engine.
 * Returns [lat, lon] array (converted from Searoute's [lon, lat] GeoJSON).
 */
function searouteSegment(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
): LatLon[] {
  try {
    const origin = {
      type: 'Feature' as const,
      properties: {},
      geometry: { type: 'Point' as const, coordinates: [fromLon, fromLat] },
    };
    const destination = {
      type: 'Feature' as const,
      properties: {},
      geometry: { type: 'Point' as const, coordinates: [toLon, toLat] },
    };

    const route = searoute(origin, destination);

    if (!route?.geometry?.coordinates?.length) {
      return [[fromLat, fromLon], [toLat, toLon]];
    }

    // Searoute returns [lon, lat] — convert to [lat, lon]
    return route.geometry.coordinates.map(
      (c: number[]) => [c[1], c[0]] as LatLon,
    );
  } catch {
    // Fallback: straight line (should rarely happen)
    return [[fromLat, fromLon], [toLat, toLon]];
  }
}

/* ─── Segment routing with AIS priority ──────────────────── */

/**
 * Get route between two ports.
 * Priority: 1) Real AIS trace  2) Searoute engine  3) Straight line
 */
function getSegmentRoute(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
): LatLon[] {
  const key = cacheKey(fromLat, fromLon, toLat, toLon);

  // Check cache first
  if (routeCache.has(key)) {
    return routeCache.get(key)!;
  }

  // Priority 1: Real AIS trace
  const aisTrace = aisTraceStore.get(key);
  if (aisTrace && aisTrace.length >= 2) {
    routeCache.set(key, aisTrace);
    return aisTrace;
  }

  // Also check reverse direction
  const reverseKey = cacheKey(toLat, toLon, fromLat, fromLon);
  const aisTraceReverse = aisTraceStore.get(reverseKey);
  if (aisTraceReverse && aisTraceReverse.length >= 2) {
    const reversed = [...aisTraceReverse].reverse();
    routeCache.set(key, reversed);
    return reversed;
  }

  // Priority 2: Searoute engine
  const route = searouteSegment(fromLat, fromLon, toLat, toLon);
  routeCache.set(key, route);
  return route;
}

/* ─── Public API ─────────────────────────────────────────── */

/**
 * Build a complete maritime route for a service.
 *
 * Given a list of resolved ports, generates a smooth polyline
 * that follows realistic sea lanes (via Searoute) or real AIS traces.
 *
 * @returns Array of [lat, lon] points for the full route polyline
 */
export function buildMaritimeRoute(
  ports: Array<{ lat: number; lon: number; name: string }>,
): LatLon[] {
  if (ports.length < 2) return ports.map((p) => [p.lat, p.lon] as LatLon);

  const fullRoute: LatLon[] = [];

  for (let i = 0; i < ports.length - 1; i++) {
    const from = ports[i];
    const to = ports[i + 1];

    const segment = getSegmentRoute(from.lat, from.lon, to.lat, to.lon);

    // Avoid duplicate points at segment junctions
    if (i === 0) {
      fullRoute.push(...segment);
    } else {
      fullRoute.push(...segment.slice(1));
    }
  }

  return fullRoute;
}

/**
 * Resolve a port name to coordinates.
 * Checks the known port locations dictionary.
 */
export function resolvePortLocation(portName: string): LatLon | null {
  const lower = portName.toLowerCase().trim();
  for (const [key, coords] of Object.entries(PORT_LOCATIONS)) {
    if (lower.includes(key) || key.includes(lower)) {
      return coords;
    }
  }
  return null;
}

/**
 * Clear the route cache (useful after registering new AIS traces).
 */
export function clearRouteCache(): void {
  routeCache.clear();
}

/**
 * Get cache statistics for monitoring.
 */
export function getRouteCacheStats(): {
  cachedRoutes: number;
  aisTraces: number;
} {
  return {
    cachedRoutes: routeCache.size,
    aisTraces: aisTraceStore.size,
  };
}
