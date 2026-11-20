import { useMutation, useQueryClient } from '@tanstack/react-query'
import { findPostInCache, patchPostCache, postKeys } from '@/entities/post'
import { setPostLike } from './likePost'

export type LikePostVariables = { like: boolean }

type LikeState = { likedByMe: boolean; likesCount: number }

// Last server-confirmed state per post while a chain of in-flight mutations exists
const confirmed = new Map<string, LikeState | undefined>()

// Optimistic update of feed pages and post detail, rolled back if the request fails.
// Requests for one post share a scope: they run serially in click order (onMutate still runs at once).
export function useLikePost(postId: string) {
  const queryClient = useQueryClient()
  const mutationKey = ['post', 'like', postId]
  return useMutation({
    mutationKey,
    scope: { id: `like:${postId}` },
    mutationFn: ({ like }: LikePostVariables) => setPostLike(postId, like),
    onMutate: async ({ like }) => {
      // The mutation itself is already counted as pending, so 1 means it starts a new chain
      const startsChain = queryClient.isMutating({ mutationKey }) === 1
      await queryClient.cancelQueries({ queryKey: postKeys.all })
      const current = findPostInCache(queryClient, postId)
      const previous = current && { likedByMe: current.likedByMe, likesCount: current.likesCount }
      if (startsChain) confirmed.set(postId, previous)
      patchPostCache(queryClient, postId, (post) => ({
        ...post,
        likedByMe: like,
        likesCount: Math.max(0, post.likesCount + (like ? 1 : -1)),
      }))
      return { previous }
    },
    onSuccess: (_data, { like }) => {
      const base = confirmed.get(postId)
      if (base) {
        confirmed.set(postId, {
          likedByMe: like,
          likesCount: Math.max(0, base.likesCount + (like ? 1 : -1)),
        })
      }
    },
    onError: () => {
      // A newer click already set the state, rolling back would overwrite it
      if (queryClient.isMutating({ mutationKey }) !== 1) return
      // Roll back to the last confirmed state, not to the optimistic state of a failed click
      const previous = confirmed.get(postId)
      if (previous) patchPostCache(queryClient, postId, (post) => ({ ...post, ...previous }))
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey }) === 1) confirmed.delete(postId)
    },
  })
}
