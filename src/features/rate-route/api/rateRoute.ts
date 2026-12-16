import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

// RouteRatingDto: the route's rating after the change
export type RouteRatingState = { routeId: string; average: number; ratingsCount: number; myRating: number | null }

const root = { baseURL: env.apiRootUrl }

// rating 1..5 sets or changes the viewer's rating, null removes it
export async function setRouteRating(routeId: string, rating: number | null): Promise<RouteRatingState> {
  const url = `/routes/${encodeURIComponent(routeId)}/rating`
  const { data } =
    rating === null
      ? await apiClient.delete<RouteRatingState>(url, root)
      : await apiClient.put<RouteRatingState>(url, { rating }, root)
  return data
}
