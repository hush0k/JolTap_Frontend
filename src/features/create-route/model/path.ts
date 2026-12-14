import type { PathPoint } from "./types"

export const coordinatesName = (lat: number, lng: number) => `${lat.toFixed(4)}, ${lng.toFixed(4)}`

export const newPoint = (lat: number, lng: number, name = coordinatesName(lat, lng)): PathPoint => ({
    id: crypto.randomUUID(), name, lat, lng,
})

// Moves a point one step up (-1) or down (1); the list stays as is at the edges
export function movePoint(points: PathPoint[], id: string, step: -1 | 1): PathPoint[] {
    const from = points.findIndex((p) => p.id === id)
    const to = from + step
    if (from < 0 || to < 0 || to >= points.length) return points
    const next = [...points]
    ;[next[from], next[to]] = [next[to], next[from]]
    return next
}
