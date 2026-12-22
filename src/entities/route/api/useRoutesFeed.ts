import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { getRoute, getRoutes, getUserRoutes } from './getRoutes'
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

// All routes of one user, newest first
export function useUserRoutes(userId: string | undefined) {
  const loadContext = useRouteContext()
  return useQuery({
    queryKey: routeKeys.byUser(userId ?? ''),
    queryFn: async () => getUserRoutes(userId as string, await loadContext()),
    enabled: Boolean(userId),
  })
}

// One route by id; `undefined` id keeps the query off
export function useRoute(routeId: string | undefined) {
  const loadContext = useRouteContext()
  return useQuery({
    queryKey: routeKeys.detail(routeId ?? ''),
    queryFn: async () => getRoute(routeId as string, await loadContext()),
    enabled: Boolean(routeId),
    retry: false,
  })
}
