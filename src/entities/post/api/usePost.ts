import { useQuery } from '@tanstack/react-query'
import { FEED_TABS } from '../model/types'
import type { FeedCategory, FeedTab } from '../model/types'
import { getPost, getPostComments, getUserPosts } from './getPost'
import { usePostContext } from './usePostContext'

export const postKeys = {
  all: ['post'] as const,
  // Filters are sorted here (and only here) so that their order never changes the key
  // Prefixes matching every feed / every detail query
  feeds: () => [...postKeys.all, 'feed'] as const,
  details: () => [...postKeys.all, 'detail'] as const,
  feed: (tab: FeedTab, filters: readonly FeedCategory[]) => [...postKeys.feeds(), tab, [...filters].sort()] as const,
  // Tab segment of a feed key built by `feed`
  feedTab: (queryKey: readonly unknown[]): FeedTab | undefined => FEED_TABS.find((tab) => tab === queryKey[2]),
  detail: (id: string) => [...postKeys.details(), id] as const,
  byUser: (userId: string) => [...postKeys.all, 'user', userId] as const,
  comments: (id: string) => [...postKeys.all, 'comments', id] as const,
}

export function usePost(id: string | undefined) {
  const loadContext = usePostContext()
  return useQuery({
    queryKey: postKeys.detail(id ?? ''),
    queryFn: async () => getPost(id as string, await loadContext()),
    enabled: Boolean(id),
  })
}

export function usePostComments(id: string, enabled: boolean) {
  return useQuery({
    queryKey: postKeys.comments(id),
    queryFn: () => getPostComments(id),
    enabled,
  })
}

// All posts of one user (see getUserPosts: filtered on the client for now)
export function useUserPosts(userId: string | undefined) {
  const loadContext = usePostContext()
  return useQuery({
    queryKey: postKeys.byUser(userId ?? ''),
    queryFn: async () => getUserPosts(userId as string, await loadContext()),
    enabled: Boolean(userId),
  })
}
