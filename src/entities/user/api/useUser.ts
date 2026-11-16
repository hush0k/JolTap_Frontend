import { useQuery } from '@tanstack/react-query'
import { getUser } from './getUser'

export const userKeys = {
  all: ['user'] as const,
  me: ['user', 'me'] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
}

export function useUser(id: string | undefined) {
  return useQuery({
    queryKey: userKeys.detail(id ?? ''),
    queryFn: () => getUser(id as string),
    enabled: Boolean(id),
  })
}
