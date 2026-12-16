import type { RouteFormData } from "./types"

// The backend needs a name to create a route. Expenses and photos are not autosaved: they are sent on publish.
export const isRouteEmpty = (data: RouteFormData) => !data.name.trim()

export const routeKey = (data: RouteFormData) =>
    JSON.stringify([
        data.name.trim(),
        data.difficulty,
        data.country,
        data.city,
        data.startedAt,
        data.endedAt,
        data.travelers,
        data.distanceKm,
        data.path.map(({ lat, lng }) => [lat, lng]),
        data.description.trim(),
    ])
