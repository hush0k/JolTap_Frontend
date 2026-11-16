import { useMutation, useQueryClient } from '@tanstack/react-query'
import { findPostInCache, patchPostCache, postKeys } from '@/entities/post'
import { setPostLike } from './likePost'

export type LikePostVariables = { postId: string; like: boolean }

// Optimistic update of feed pages and post detail, rolled back if the request fails
export function useLikePost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ postId, like }: LikePostVariables) => setPostLike(postId, like),
    onMutate: async ({ postId, like }) => {
      await queryClient.cancelQueries({ queryKey: postKeys.all })
      const current = findPostInCache(queryClient, postId)
      const previous = current && { likedByMe: current.likedByMe, likesCount: current.likesCount }
      patchPostCache(queryClient, postId, (post) => ({
        ...post,
        likedByMe: like,
        likesCount: Math.max(0, post.likesCount + (like ? 1 : -1)),
      }))
      return { postId, previous }
    },
    onError: (_error, _variables, context) => {
      const previous = context?.previous
      if (context && previous) patchPostCache(queryClient, context.postId, (post) => ({ ...post, ...previous }))
    },
  })
}
