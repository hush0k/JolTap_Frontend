import { useQuery } from '@tanstack/react-query'
import { getPost } from './getPost'

export const postKeys = {
  all: ['post'] as const,
  detail: (id: string) => [...postKeys.all, 'detail', id] as const,
}

export function usePost(id: string | undefined) {
  return useQuery({
    queryKey: postKeys.detail(id ?? ''),
    queryFn: () => getPost(id as string),
    enabled: Boolean(id),
  })
}
