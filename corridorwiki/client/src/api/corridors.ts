import { apiFetch } from './client';
import type { Corridor, CorridorSummary, CorridorRoute, CorridorReport, ShippingServiceRoute, VesselPosition, VesselTrack, VesselDetail } from './types';

export function getCorridors(): Promise<Corridor[]> {
  return apiFetch<Corridor[]>('/api/corridors');
}

export function getCorridor(code: string): Promise<Corridor> {
  return apiFetch<Corridor>(`/api/corridors/${code}`);
}

export function getCorridorSummary(code: string): Promise<CorridorSummary> {
  return apiFetch<CorridorSummary>(`/api/corridors/${code}/summary`);
}

export function getCorridorRoute(code: string): Promise<CorridorRoute> {
  return apiFetch<CorridorRoute>(`/api/corridors/${code}/route`);
}

export function getCorridorReports(code: string, hours = 6): Promise<CorridorReport[]> {
  return apiFetch<CorridorReport[]>(`/api/corridors/${code}/reports?hours=${hours}`);
}

export function getShippingServices(): Promise<ShippingServiceRoute[]> {
  return apiFetch<ShippingServiceRoute[]>('/api/shipping-services');
}

// ─── Vessel / Maritime Intelligence ──────────────────────

export function getVessels(params?: {
  zone?: string;
  service?: string;
  search?: string;
  limit?: number;
}): Promise<VesselPosition[]> {
  const query = new URLSearchParams();
  if (params?.zone) query.set('zone', params.zone);
  if (params?.service) query.set('service', params.service);
  if (params?.search) query.set('search', params.search);
  if (params?.limit) query.set('limit', String(params.limit));
  const qs = query.toString();
  return apiFetch<VesselPosition[]>(`/api/ais/vessels${qs ? `?${qs}` : ''}`);
}

export function getVesselDetail(mmsi: number): Promise<VesselDetail> {
  return apiFetch<VesselDetail>(`/api/ais/vessels/${mmsi}`);
}

export function getVesselTrack(mmsi: number, hours = 24): Promise<VesselTrack> {
  return apiFetch<VesselTrack>(`/api/ais/vessels/${mmsi}/track?hours=${hours}`);
}
