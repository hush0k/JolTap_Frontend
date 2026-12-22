import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { userKeys, useCurrentUserId } from '@/entities/user'
import { tokenStorage } from '@/shared/api'
import { deleteAccount, updateAccount, type AccountPatch } from './accountApi'

export function useUpdateAccount() {
  const queryClient = useQueryClient()
  const userId = useCurrentUserId().data
  return useMutation({
    mutationFn: (patch: AccountPatch) => updateAccount(userId as string, patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  })
}

// After the account is gone the session is dropped and nothing of it stays in the cache
export function useDeleteAccount() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const userId = useCurrentUserId().data
  return useMutation({
    mutationFn: () => deleteAccount(userId as string),
    onSuccess: () => {
      tokenStorage.clear()
      void navigate('/login', { replace: true })
      queryClient.clear()
    },
  })
}
