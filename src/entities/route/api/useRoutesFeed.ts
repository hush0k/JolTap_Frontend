import { useInfiniteQuery } from '@tanstack/react-query'
import { getRoutes } from './getRoutes'
import { routeKeys } from './routeKeys'
import { useRouteContext } from './useRouteContext'

export const ROUTES_PAGE_SIZE = 5

export function useRoutesFeed() {
  const loadContext = useRouteContext()
  return useInfiniteQuery({
    queryKey: routeKeys.feed(),
    queryFn: async ({ pageParam }) => getRoutes({ page: pageParam, size: ROUTES_PAGE_SIZE }, await loadContext()),
    initialPageParam: 0,
    // Pages are zero-based: there is a next page while the current one is not the last
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
  })
}
