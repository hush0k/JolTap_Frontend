import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripKeys } from '@/entities/companion-trip'
import { cancelJoinRequest, joinTrip, type JoinTripInput } from './joinTrip'

// Refetches the trips afterwards so `requestedByMe` flips on the card
export function useJoinTrip(tripId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: JoinTripInput) => joinTrip(tripId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  })
}

export function useCancelJoinRequest(tripId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => cancelJoinRequest(tripId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  })
}
