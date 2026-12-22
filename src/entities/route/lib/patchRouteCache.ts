import type { InfiniteData, QueryClient } from '@tanstack/react-query'
import type { PageResponse } from '@/shared/api'
import { routeKeys } from '../api/routeKeys'
import type { RouteSummaryDto } from '../model/types'

// Applies `patch` to one route in the feed and in every user's route list; returns the route as it was
export function patchRouteCache(
  queryClient: QueryClient,
  routeId: string,
  patch: (route: RouteSummaryDto) => RouteSummaryDto,
): RouteSummaryDto | undefined {
  let before: RouteSummaryDto | undefined
  const apply = (route: RouteSummaryDto) => {
    if (route.id !== routeId) return route
    before ??= route
    return patch(route)
  }
  queryClient.setQueriesData<InfiniteData<PageResponse<RouteSummaryDto>, number>>({ queryKey: routeKeys.feed() }, (data) =>
    data && { ...data, pages: data.pages.map((page) => ({ ...page, content: page.content.map(apply) })) },
  )
  queryClient.setQueriesData<RouteSummaryDto[]>({ queryKey: [...routeKeys.all, 'user'] }, (data) => data?.map(apply))
  queryClient.setQueriesData<RouteSummaryDto>({ queryKey: [...routeKeys.all, 'detail'] }, (data) => data && apply(data))
  return before
}
