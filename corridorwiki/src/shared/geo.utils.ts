/**
 * Utilitaires géospatiaux
 * Toutes les coordonnées en WGS84 (SRID 4326)
 */

/** Crée un point GeoJSON pour TypeORM/PostGIS */
export function createPoint(lat: number, lon: number): object {
  return {
    type: 'Point',
    coordinates: [lon, lat], // GeoJSON = [lon, lat]
  };
}

/** Crée un polygone GeoJSON pour TypeORM/PostGIS */
export function createPolygon(
  coordinates: [number, number][],
): object {
  // coordinates = array de [lon, lat], le dernier point doit fermer le polygone
  const closed =
    coordinates[0][0] === coordinates[coordinates.length - 1][0] &&
    coordinates[0][1] === coordinates[coordinates.length - 1][1]
      ? coordinates
      : [...coordinates, coordinates[0]];

  return {
    type: 'Polygon',
    coordinates: [closed],
  };
}

/**
 * Distance Haversine entre deux points (en km)
 * Utilisé pour les calculs rapides côté app, pas pour la précision PostGIS
 */
export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Nautical miles to km */
export function nmToKm(nm: number): number {
  return nm * 1.852;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}
