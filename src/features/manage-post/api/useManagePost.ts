import { useMutation, useQueryClient } from '@tanstack/react-query'
import { patchPostCache, postKeys, removePostFromCache } from '@/entities/post'
import { deletePost, updatePostText } from './managePost'

// The new text shows in the feed and the detail at once after the server accepts it
export function useEditPost(postId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (text: string) => updatePostText(postId, text),
    onSuccess: async (_data, text) => {
      patchPostCache(queryClient, postId, (post) => ({ ...post, text }))
      // User lists are not patched in place
      await queryClient.invalidateQueries({ queryKey: [...postKeys.all, 'user'] })
    },
  })
}

export function useDeletePost(postId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => deletePost(postId),
    onSuccess: () => removePostFromCache(queryClient, postId),
  })
}
