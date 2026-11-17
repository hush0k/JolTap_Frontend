export type GeoPoint = {
    id: string
    lat: number
    lng: number
}

export type ProjectedPoint = {
    id: string
    x: number
    y: number
}

export type ProjectOptions = {
    width: number
    height: number
    // Inner padding on every side, in viewBox units
    padding: number
}

// Projects lat/lng to viewBox coordinates: equirectangular with longitude shrunk by cos(lat),
// one uniform scale for both axes, result centered. North is up (y grows downwards).
// A single point or identical coordinates land in the center of the box.
export function projectPoints(points: readonly GeoPoint[], { width, height, padding }: ProjectOptions): ProjectedPoint[] {
    if (points.length === 0) return []

    const lats = points.map((p) => p.lat)
    const lngs = points.map((p) => p.lng)
    const minLat = Math.min(...lats)
    const maxLat = Math.max(...lats)
    const minLng = Math.min(...lngs)
    const maxLng = Math.max(...lngs)

    const midLat = (minLat + maxLat) / 2
    const lngScale = Math.cos((midLat * Math.PI) / 180)
    const spanX = (maxLng - minLng) * lngScale
    const spanY = maxLat - minLat

    const innerW = Math.max(width - padding * 2, 1)
    const innerH = Math.max(height - padding * 2, 1)
    const scales = [spanX > 0 ? innerW / spanX : Infinity, spanY > 0 ? innerH / spanY : Infinity]
    const raw = Math.min(...scales)
    const scale = Number.isFinite(raw) ? raw : 0

    const offsetX = (width - spanX * scale) / 2
    const offsetY = (height - spanY * scale) / 2

    return points.map((p) => ({
        id: p.id,
        x: offsetX + (p.lng - minLng) * lngScale * scale,
        y: offsetY + (maxLat - p.lat) * scale,
    }))
}
