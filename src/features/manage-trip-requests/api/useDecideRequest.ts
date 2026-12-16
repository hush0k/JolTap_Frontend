import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripKeys } from '@/entities/companion-trip'
import { closeTrip, decideRequest, markSeen, type Decision } from './decideRequest'

// Refetches requests and trips: an accepted request changes the seat count
export function useDecideRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ requestId, decision }: { requestId: string; decision: Decision }) => decideRequest(requestId, decision),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  })
}

export function useMarkSeen() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markSeen,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.unseen() }),
  })
}

export function useCloseTrip(tripId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => closeTrip(tripId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  })
}
