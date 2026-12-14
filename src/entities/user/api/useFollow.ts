import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { followUser, getFollowingIds } from './follow'
import { userKeys } from './useUser'

export const followingKey = ['user', 'following-ids'] as const

// Who the signed-in user follows and how to follow someone else.
// Following is one-way for now: the backend has no unfollow.
export function useFollow() {
  const queryClient = useQueryClient()
  const following = useQuery({ queryKey: followingKey, queryFn: getFollowingIds })

  const mutation = useMutation({
    mutationFn: followUser,
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: followingKey })
      const previous = queryClient.getQueryData<string[]>(followingKey)
      queryClient.setQueryData<string[]>(followingKey, (ids = []) => (ids.includes(id) ? ids : [...ids, id]))
      return { previous }
    },
    onError: (_error, _id, context) => queryClient.setQueryData(followingKey, context?.previous),
    // Follower and following counters of both users changed
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: followingKey })
      void queryClient.invalidateQueries({ queryKey: userKeys.all })
    },
  })

  return {
    isFollowing: (id: string) => following.data?.includes(id) ?? false,
    follow: (id: string) => mutation.mutate(id),
    // Buttons stay disabled until the list is known, so nobody follows twice
    isReady: following.isSuccess,
  }
}
