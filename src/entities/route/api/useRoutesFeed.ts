import { useInfiniteQuery } from '@tanstack/react-query'
import { getRoutes } from './getRoutes'
import { routeKeys } from './routeKeys'

export const ROUTES_PAGE_SIZE = 5

export function useRoutesFeed() {
  return useInfiniteQuery({
    queryKey: routeKeys.feed(),
    queryFn: ({ pageParam }) => getRoutes({ page: pageParam, size: ROUTES_PAGE_SIZE }),
    initialPageParam: 0,
    // Pages are zero-based: there is a next page while the current one is not the last
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
  })
}
