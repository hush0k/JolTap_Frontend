import { useQuery } from '@tanstack/react-query'
import { getPost } from './getPost'

export const postKeys = {
  all: ['post'] as const,
  feed: (tab: string, filters: readonly string[]) => [...postKeys.all, 'feed', tab, [...filters].sort()] as const,
  // Tab segment of a feed key built by `feed`
  feedTab: (queryKey: readonly unknown[]) => queryKey[2],
  detail: (id: string) => [...postKeys.all, 'detail', id] as const,
}

export function usePost(id: string | undefined) {
  return useQuery({
    queryKey: postKeys.detail(id ?? ''),
    queryFn: () => getPost(id as string),
    enabled: Boolean(id),
  })
}
