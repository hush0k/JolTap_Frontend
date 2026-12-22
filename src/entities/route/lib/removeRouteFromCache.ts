import type { InfiniteData, QueryClient } from '@tanstack/react-query'
import type { PageResponse } from '@/shared/api'
import { routeKeys } from '../api/routeKeys'
import type { RouteSummaryDto } from '../model/types'

// Drops one route from the feed and from every user's route list
export function removeRouteFromCache(queryClient: QueryClient, routeId: string): void {
  const keep = (route: RouteSummaryDto) => route.id !== routeId
  queryClient.setQueriesData<InfiniteData<PageResponse<RouteSummaryDto>, number>>({ queryKey: routeKeys.feed() }, (data) =>
    data && { ...data, pages: data.pages.map((page) => ({ ...page, content: page.content.filter(keep) })) },
  )
  queryClient.setQueriesData<RouteSummaryDto[]>({ queryKey: [...routeKeys.all, 'user'] }, (data) => data?.filter(keep))
  queryClient.removeQueries({ queryKey: routeKeys.detail(routeId) })
}
