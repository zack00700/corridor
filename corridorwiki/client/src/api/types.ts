/* ─── API Response Types ─────────────────────────────────── */

export interface Corridor {
  id: string;
  code: string;
  name: string;
  origin_city: string;
  destination_city: string;
  total_distance_km: number;
  region: string;
  status: string;
  waypoints: CorridorWaypoint[];
}

export interface CorridorWaypoint {
  id: string;
  name: string;
  country_code: string;
  is_border: boolean;
  sequence_order: number;
  position: {
    type: string;
    coordinates: [number, number]; // [lon, lat]
  };
}

export interface SegmentScore {
  segmentFrom: string;
  segmentTo: string;
  congestionScore: number;
  avgWaitTimeMin: number;
  reportCount: number;
  normalTimeH: number;
  color: 'green' | 'orange' | 'red' | 'gray';
}

export interface CorridorSummary {
  corridorCode: string;
  corridorName: string;
  globalScore: number;
  globalColor: 'green' | 'orange' | 'red' | 'gray';
  segments: SegmentScore[];
  totalReports: number;
  lastReportAt: string | null;
}

export interface RouteSegment {
  from: string;
  to: string;
  distanceKm: number;
  durationMin: number;
  geometry: [number, number][];
}

export interface CorridorRoute {
  corridorCode: string;
  corridorName: string;
  totalDistanceKm: number;
  totalDurationMin: number;
  segments: RouteSegment[];
  geojson: GeoJSON.FeatureCollection;
}

export interface CorridorReport {
  id: string;
  corridor_id: string;
  report_type: 'CHECKPOINT' | 'BORDER' | 'ROAD' | 'PORT_EXIT' | 'SECURITY';
  location_name: string | null;
  wait_time_min: number | null;
  description: string | null;
  confidence_score: number;
  created_at: string;
}

export interface WikiDocument {
  name: string;
  description: string;
  issuer: string;
  estimated_cost_usd: number;
  mandatory: boolean;
}

export interface WikiEntry {
  id: string;
  corridor_id: string;
  commodity_hs_code: string;
  commodity_name: string;
  documents_required: WikiDocument[];
  estimated_cost_usd: number;
  estimated_time_h: number;
  tips: string;
  contributor_count: number;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
  ais: {
    connected: boolean;
    totalPositions: number;
    totalEvents: number;
  };
}

export interface ShippingServicePort {
  name: string;
  lat: number | null;
  lon: number | null;
  resolved: boolean;
}

export interface ShippingServiceRoute {
  id: string;
  carrier: string;
  serviceName: string;
  tradeLane: string;
  frequency: string;
  capacityTeu: number;
  ports: ShippingServicePort[];
  routePoints: [number, number][]; // [[lat, lon], ...] — coastal polyline
}

/* ─── Vessel / Maritime Intelligence Types ──────────────── */

export interface VesselPosition {
  mmsi: number;
  name: string | null;
  vesselType: string | null;
  flag: string | null;
  lat: number;
  lon: number;
  speed: number | null;
  course: number | null;
  heading: number | null;
  navStatus: string | null;
  destination: string | null;
  receivedAt: string;
  serviceId: string | null;
  serviceName: string | null;
  carrier: string | null;
}

export interface VesselTrackPoint {
  lat: number;
  lon: number;
  speed: number | null;
  course: number | null;
  navStatus: string | null;
  receivedAt: string;
}

export interface VesselTrack {
  mmsi: number;
  hours: number;
  pointCount: number;
  track: VesselTrackPoint[];
}

export interface VesselDetail {
  mmsi: number;
  name: string | null;
  imo: number | null;
  vesselType: string | null;
  flag: string | null;
  length: number | null;
  width: number | null;
  serviceId: string | null;
  serviceName: string | null;
  carrier: string | null;
  position: {
    lat: number;
    lon: number;
    speed: number | null;
    course: number | null;
    heading: number | null;
    navStatus: string | null;
    destination: string | null;
    receivedAt: string;
  } | null;
}

/* GeoJSON namespace for type hints */
export declare namespace GeoJSON {
  interface FeatureCollection {
    type: 'FeatureCollection';
    features: Feature[];
  }
  interface Feature {
    type: 'Feature';
    geometry: {
      type: string;
      coordinates: number[] | number[][];
    };
    properties: Record<string, unknown>;
  }
}
