import { useMutation, useQueryClient } from '@tanstack/react-query'
import { findPostInCache, patchPostCache, postKeys } from '@/entities/post'
import { setPostSave } from './savePost'

export type SavePostVariables = { save: boolean }

// Last server-confirmed state per post while a chain of in-flight mutations exists
const confirmed = new Map<string, boolean | undefined>()

// Optimistic update of feed pages and post detail, rolled back if the request fails.
// Requests for one post share a scope: they run serially in click order (onMutate still runs at once).
export function useSavePost(postId: string) {
  const queryClient = useQueryClient()
  const mutationKey = ['post', 'save', postId]
  return useMutation({
    mutationKey,
    scope: { id: `save:${postId}` },
    mutationFn: ({ save }: SavePostVariables) => setPostSave(postId, save),
    onMutate: async ({ save }) => {
      // The mutation itself is already counted as pending, so 1 means it starts a new chain
      const startsChain = queryClient.isMutating({ mutationKey }) === 1
      await queryClient.cancelQueries({ queryKey: postKeys.all })
      const previous = findPostInCache(queryClient, postId)?.savedByMe
      if (startsChain) confirmed.set(postId, previous)
      patchPostCache(queryClient, postId, (post) => ({ ...post, savedByMe: save }))
      return { previous }
    },
    onSuccess: (_data, { save }) => {
      if (confirmed.has(postId)) confirmed.set(postId, save)
    },
    onError: () => {
      // A newer click already set the state, rolling back would overwrite it
      if (queryClient.isMutating({ mutationKey }) !== 1) return
      // Roll back to the last confirmed state, not to the optimistic state of a failed click
      const previous = confirmed.get(postId)
      if (previous === undefined) return
      patchPostCache(queryClient, postId, (post) => ({ ...post, savedByMe: previous }))
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey }) === 1) confirmed.delete(postId)
    },
  })
}
