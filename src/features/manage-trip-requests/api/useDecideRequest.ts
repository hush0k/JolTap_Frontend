import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripKeys } from '@/entities/companion-trip'
import { closeTrip, markSeen } from './decideRequest'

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
