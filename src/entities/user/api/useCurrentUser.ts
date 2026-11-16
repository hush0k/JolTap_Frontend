import { useQuery } from '@tanstack/react-query'
import { getCurrentUser } from './getCurrentUser'
import { userKeys } from './useUser'

export function useCurrentUser() {
  return useQuery({
    queryKey: userKeys.me,
    queryFn: getCurrentUser,
  })
}
