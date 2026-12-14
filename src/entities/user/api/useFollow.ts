import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getCurrentUserId } from '@/shared/api'
import { followUser, getFollowingIds } from './follow'
import type { UserProfile } from './getUser'
import { userKeys } from './useUser'

export const followingKey = ['user', 'following-ids'] as const

type CounterKey = 'followersCount' | 'followingCount'

// Bumps a counter in the cached profile; returns the previous value to roll back to
function bump(queryClient: QueryClient, key: readonly unknown[], counter: CounterKey, by: number) {
  const previous = queryClient.getQueryData<UserProfile>(key)
  if (previous) {
    queryClient.setQueryData<UserProfile>(key, {
      ...previous,
      counts: { ...previous.counts, [counter]: Math.max(0, previous.counts[counter] + by) },
    })
  }
  return previous
}

// Who the signed-in user follows and how to follow someone else.
// The counters change on the client at once and are not refetched: the backend keeps its own.
// Following is one-way for now: the backend has no unfollow.
export function useFollow() {
  const queryClient = useQueryClient()
  const following = useQuery({ queryKey: followingKey, queryFn: getFollowingIds, staleTime: Infinity })

  const mutation = useMutation({
    mutationFn: followUser,
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: followingKey })
      const me = await getCurrentUserId()
      const previousIds = queryClient.getQueryData<string[]>(followingKey)
      if (previousIds?.includes(id)) return { previousIds, rollback: [] }
      queryClient.setQueryData<string[]>(followingKey, (ids = []) => [...ids, id])
      // The followed user gains a follower, the signed-in user gains a subscription
      const rollback = [
        { key: userKeys.detail(id), previous: bump(queryClient, userKeys.detail(id), 'followersCount', 1) },
        { key: userKeys.detail(me), previous: bump(queryClient, userKeys.detail(me), 'followingCount', 1) },
        { key: userKeys.me, previous: bump(queryClient, userKeys.me, 'followingCount', 1) },
      ]
      return { previousIds, rollback }
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(followingKey, context?.previousIds)
      context?.rollback.forEach(({ key, previous }) => previous && queryClient.setQueryData(key, previous))
    },
  })

  return {
    isFollowing: (id: string) => following.data?.includes(id) ?? false,
    follow: (id: string) => mutation.mutate(id),
    // Buttons stay disabled until the list is known, so nobody follows twice
    isReady: following.isSuccess,
  }
}
