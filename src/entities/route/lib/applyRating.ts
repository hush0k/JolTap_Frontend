import type { RouteSummaryDto } from '../model/types'

// The route as it looks after the viewer sets (1..5) or removes (null) their rating
export function applyRating(route: RouteSummaryDto, next: number | null): RouteSummaryDto {
  const count = route.rating?.count ?? 0
  const total = (route.rating?.avg ?? 0) * count - (route.myRating ?? 0) + (next ?? 0)
  const newCount = count - (route.myRating === null ? 0 : 1) + (next === null ? 0 : 1)
  return { ...route, myRating: next, rating: newCount > 0 ? { avg: total / newCount, count: newCount } : null }
}
