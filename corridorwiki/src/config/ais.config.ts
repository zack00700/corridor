/**
 * AIS Configuration
 * - Zones de surveillance avec taux d'échantillonnage différenciés
 * - Ports cibles Afrique : 1 position/min
 * - Reste du monde : 1 position/10 min
 */

export interface AisZone {
  name: string;
  boundingBox: [[number, number], [number, number]]; // [[latMin, lonMin], [latMax, lonMax]]
  samplingIntervalMs: number;
  priority: 'HIGH' | 'NORMAL';
}

export const AIS_ZONES: AisZone[] = [
  {
    name: 'West Africa',
    boundingBox: [[-5, -20], [15, 15]],
    samplingIntervalMs: 60_000, // 1 min
    priority: 'HIGH',
  },
  {
    name: 'East Africa',
    boundingBox: [[-15, 30], [15, 55]],
    samplingIntervalMs: 60_000,
    priority: 'HIGH',
  },
  {
    name: 'Southern Africa',
    boundingBox: [[-35, 10], [-15, 45]],
    samplingIntervalMs: 60_000,
    priority: 'HIGH',
  },
  {
    name: 'Global',
    boundingBox: [[-90, -180], [90, 180]],
    samplingIntervalMs: 600_000, // 10 min
    priority: 'NORMAL',
  },
];

/** Seuils de détection événements portuaires */
export const PORT_EVENT_THRESHOLDS = {
  anchoredMaxSpeedKnots: 1.0,
  berthedMaxSpeedKnots: 0.5,
  departedMinSpeedKnots: 3.0,
};
