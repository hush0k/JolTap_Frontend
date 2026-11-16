import { useMutation, useQueryClient } from '@tanstack/react-query'
import { findPostInCache, patchPostCache, postKeys } from '@/entities/post'
import { setPostSave } from './savePost'

export type SavePostVariables = { postId: string; save: boolean }

// Optimistic update of feed pages and post detail, rolled back if the request fails
export function useSavePost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ postId, save }: SavePostVariables) => setPostSave(postId, save),
    onMutate: async ({ postId, save }) => {
      await queryClient.cancelQueries({ queryKey: postKeys.all })
      const previous = findPostInCache(queryClient, postId)?.savedByMe
      patchPostCache(queryClient, postId, (post) => ({ ...post, savedByMe: save }))
      return { postId, previous }
    },
    onError: (_error, _variables, context) => {
      const previous = context?.previous
      if (context && previous !== undefined) patchPostCache(queryClient, context.postId, (post) => ({ ...post, savedByMe: previous }))
    },
  })
}
