const EARTH_RADIUS_KM = 6371

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

/**
 * Haversine formula — returns distance in kilometers between two lat/lng points.
 */
export function haversineDistance(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/**
 * Returns true if the given point is within `radiusKm` of target.
 */
export function isWithinRadius(
  lat: number, lng: number,
  targetLat: number, targetLng: number,
  radiusKm: number
): boolean {
  return haversineDistance(lat, lng, targetLat, targetLng) <= radiusKm
}

export interface NearbyMonument {
  _id: string
  name: string
  latitude: number
  longitude: number
  distanceKm: number
  capacity?: { max: number; current: number; alertThreshold: number }
}

/**
 * Given a tourist position and an array of monuments, returns those within
 * `radiusKm` (default 0.5 km / 500 m), sorted nearest-first.
 */
export function findNearbyMonuments(
  lat: number,
  lng: number,
  monuments: Array<{ _id: unknown; name: string; location: { lat: number; lng: number }; capacity?: { max: number; current: number; alertThreshold: number } }>,
  radiusKm = 0.5
): NearbyMonument[] {
  return monuments
    .map(m => ({
      _id: String(m._id),
      name: m.name,
      latitude: m.location.lat,
      longitude: m.location.lng,
      distanceKm: haversineDistance(lat, lng, m.location.lat, m.location.lng),
      capacity: m.capacity,
    }))
    .filter(m => m.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
}

/**
 * Converts a MongoDB 2dsphere [lng, lat] array to { lat, lng } object.
 * MongoDB uses [longitude, latitude] order.
 */
export function coordsToLatLng(coords: [number, number]): { lat: number; lng: number } {
  return { lat: coords[1], lng: coords[0] }
}

/**
 * Convert { lat, lng } to MongoDB GeoJSON Point [lng, lat]
 */
export function latLngToGeoPoint(lat: number, lng: number) {
  return { type: 'Point' as const, coordinates: [lng, lat] }
}
