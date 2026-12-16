import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripKeys } from '@/entities/companion-trip'
import type { TripInput } from '../lib/buildTripInput'
import { createTrip } from './createTrip'

export function useCreateTrip() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: TripInput) => createTrip(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  })
}
