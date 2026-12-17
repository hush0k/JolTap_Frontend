import { useQueryClient } from '@tanstack/react-query'
import { tripKeys } from '@/entities/companion-trip'
import { startUpload } from '@/shared/lib'
import type { TripInput } from '../lib/buildTripInput'
import { createTrip } from './createTrip'

// Publishes in the background: the modal closes at once and the result shows as a strip and a toast
export function useCreateTrip() {
  const queryClient = useQueryClient()
  return (input: TripInput) =>
    startUpload({
      kind: 'trip',
      run: async () => {
        const id = await createTrip(input)
        await queryClient.invalidateQueries({ queryKey: tripKeys.all })
        return id
      },
    })
}
