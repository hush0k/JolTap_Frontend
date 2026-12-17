import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { findPostInCache, patchPostCache, postKeys, removePostFromCache } from '@/entities/post'
import { deletePost, updatePostText } from './managePost'

const restore = (queryClient: QueryClient, snapshot: ReturnType<QueryClient['getQueriesData']> | undefined) =>
  snapshot?.forEach(([key, data]) => queryClient.setQueryData(key, data))

// The new text shows in the feed and the detail at once; a failure puts the old text back
export function useEditPost(postId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (text: string) => updatePostText(postId, text),
    onMutate: async (text) => {
      await queryClient.cancelQueries({ queryKey: postKeys.all })
      const found = findPostInCache(queryClient, postId)
      const previous = found ? found.text : undefined
      patchPostCache(queryClient, postId, (post) => ({ ...post, text }))
      return { previous }
    },
    onError: (_error, _text, context) => {
      const previous = context?.previous
      if (previous !== undefined) patchPostCache(queryClient, postId, (post) => ({ ...post, text: previous }))
    },
    // User lists are not patched in place
    onSettled: () => queryClient.invalidateQueries({ queryKey: [...postKeys.all, 'user'] }),
  })
}

// The post leaves the feed and the profile at once; a failure brings it back
export function useDeletePost(postId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => deletePost(postId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: postKeys.all })
      const snapshot = queryClient.getQueriesData({ queryKey: postKeys.all })
      removePostFromCache(queryClient, postId)
      return { snapshot }
    },
    onError: (_error, _vars, context) => restore(queryClient, context?.snapshot),
  })
}
