import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripKeys } from '@/entities/companion-trip'
import { decideRequest, type Decision } from './decideRequest'

// Refetches requests and trips: an accepted request changes the seat count
export function useDecideRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ requestId, decision }: { requestId: string; decision: Decision }) => decideRequest(requestId, decision),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  })
}
