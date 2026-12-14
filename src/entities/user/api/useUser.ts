import { useQuery } from '@tanstack/react-query'
import { getCurrentUserId } from '@/shared/api'
import { useRankScale } from '@/shared/lib/rankScale'
import { toUserDto } from '../lib/toUserDto'
import { getUser } from './getUser'

export const userKeys = {
  all: ['user'] as const,
  me: ['user', 'me'] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
}

// Waits for the rank scale so the rank level is known on the first render
function useUserQuery(key: readonly unknown[], load: () => ReturnType<typeof getUser>, enabled: boolean) {
  const scale = useRankScale()
  return useQuery({
    queryKey: key,
    queryFn: load,
    enabled: enabled && !scale.isPending,
    select: ({ user, counts }) => toUserDto(user, counts, scale.data ?? []),
  })
}

export function useUser(id: string | undefined) {
  return useUserQuery(userKeys.detail(id ?? ''), () => getUser(id as string), Boolean(id))
}

// No GET /users/me on the backend: the id is the subject of the access token
export function useCurrentUser() {
  return useUserQuery(userKeys.me, async () => getUser(await getCurrentUserId()), true)
}

// Id of the signed-in user (the subject of the access token), without loading the profile
export function useCurrentUserId() {
  return useQuery({ queryKey: [...userKeys.me, 'id'], queryFn: getCurrentUserId, staleTime: Infinity })
}

// The profile of the given user, or of the signed-in one when no id is passed
export function useProfileUser(userId?: string) {
  const me = useCurrentUserId()
  return useUser(userId ?? me.data)
}
