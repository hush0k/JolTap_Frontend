import { useInfiniteQuery } from '@tanstack/react-query'
import type { FeedCategory, FeedTab } from '../model/types'
import { getPosts } from './getPost'
import { postKeys } from './usePost'

export const FEED_PAGE_SIZE = 10

export type UsePostsFeedParams = {
  tab: FeedTab
  filters: readonly FeedCategory[]
  // Keep showing the previous result while other filters load (never across tabs)
  keepPreviousOnFilterChange?: boolean
}

export function usePostsFeed({ tab, filters, keepPreviousOnFilterChange = false }: UsePostsFeedParams) {
  const sortedFilters = [...filters].sort()
  return useInfiniteQuery({
    queryKey: postKeys.feed(tab, sortedFilters),
    queryFn: ({ pageParam }) => getPosts({ page: pageParam, size: FEED_PAGE_SIZE, tab, filters: sortedFilters }),
    placeholderData: keepPreviousOnFilterChange
      ? (previous, previousQuery) => (previousQuery && postKeys.feedTab(previousQuery.queryKey) === tab ? previous : undefined)
      : undefined,
    initialPageParam: 0,
    // Pages are zero-based: there is a next page while the current one is not the last
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
  })
}
