import type { Coordinate, RouteStop } from '../model/types'

const EARTH_RADIUS_KM = 6371
const rad = (deg: number) => (deg * Math.PI) / 180

// Great-circle distance between two points, km
export function distanceKm(a: Coordinate, b: Coordinate): number {
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

// The backend keeps only coordinates, so stops have no names: the coordinates stand in for one.
// `km` is the straight-line distance along the path from the first point.
export function pathToStops(routeId: string, path: Coordinate[] | null): RouteStop[] {
  if (!path || path.length === 0) return []
  let km = 0
  return path.map((point, index) => {
    if (index > 0) km += distanceKm(path[index - 1], point)
    return {
      id: `${routeId}-${index}`,
      name: `${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`,
      type: index === 0 ? 'start' : index === path.length - 1 ? 'finish' : 'sight',
      note: null,
      lat: point.lat,
      lng: point.lng,
      km: Math.round(km),
      time: null,
    }
  })
}
