import { useInfiniteQuery } from '@tanstack/react-query'
import type { FeedCategory, FeedTab } from '../model/types'
import { getPosts } from './getPost'
import { postKeys } from './usePost'

export const FEED_PAGE_SIZE = 10

export type UsePostsFeedParams = {
  tab: FeedTab
  filters: readonly FeedCategory[]
}

export function usePostsFeed({ tab, filters }: UsePostsFeedParams) {
  const sortedFilters = [...filters].sort()
  return useInfiniteQuery({
    queryKey: postKeys.feed(tab, sortedFilters),
    queryFn: ({ pageParam }) => getPosts({ page: pageParam, size: FEED_PAGE_SIZE, tab, filters: sortedFilters }),
    initialPageParam: 0,
    // Pages are zero-based: there is a next page while the current one is not the last
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
  })
}
