import { useMutation, useQueryClient } from '@tanstack/react-query'
import { pendingAvatar } from '../model/pendingAvatar'
import { uploadAvatar } from './uploadAvatar'
import { userKeys } from './useUser'

// Uploads the saved registration avatar again; on success forgets the file and refreshes the profile
export function useRetryAvatarUpload() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const file = pendingAvatar.get()
      if (file) await uploadAvatar(file)
    },
    onSuccess: async () => {
      pendingAvatar.set(null)
      await queryClient.invalidateQueries({ queryKey: userKeys.all })
    },
  })
}
