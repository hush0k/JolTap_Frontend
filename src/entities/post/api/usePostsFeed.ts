import { useInfiniteQuery } from '@tanstack/react-query'
import type { FeedCategory, FeedTab } from '../model/types'
import { getPosts } from './getPost'
import { postKeys } from './usePost'
import { usePostContext } from './usePostContext'

export const FEED_PAGE_SIZE = 10

export type UsePostsFeedParams = {
  tab: FeedTab
  filters: readonly FeedCategory[]
  // Keep showing the previous result while other filters load (never across tabs)
  keepPreviousOnFilterChange?: boolean
}

export function usePostsFeed({ tab, filters, keepPreviousOnFilterChange = false }: UsePostsFeedParams) {
  const loadContext = usePostContext()
  return useInfiniteQuery({
    queryKey: postKeys.feed(tab, filters),
    // Tab and (already sorted) filters are read from the key so the request always matches it
    queryFn: async ({ pageParam, queryKey: [, , keyTab, keyFilters] }) =>
      getPosts({ page: pageParam, size: FEED_PAGE_SIZE, tab: keyTab, filters: keyFilters }, await loadContext()),
    placeholderData: keepPreviousOnFilterChange
      ? (previous, previousQuery) => (previousQuery && postKeys.feedTab(previousQuery.queryKey) === tab ? previous : undefined)
      : undefined,
    initialPageParam: 0,
    // Pages are zero-based: there is a next page while the current one is not the last
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
  })
}
