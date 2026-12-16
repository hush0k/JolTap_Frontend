import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'
import { tripKeys } from './useTrips'

export type Decision = 'accept' | 'reject'

async function decideRequest(requestId: string, decision: Decision): Promise<void> {
  await apiClient.post(`/companion/requests/${encodeURIComponent(requestId)}/${decision}`, null, {
    baseURL: env.apiRootUrl,
  })
}

// Refetches requests and trips: an accepted request changes the seat count
export function useDecideRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ requestId, decision }: { requestId: string; decision: Decision }) => decideRequest(requestId, decision),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  })
}
