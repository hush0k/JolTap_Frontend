import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { PageResponse } from '@/shared/api'
import { tripKeys, type TripDto } from '@/entities/companion-trip'
import { cancelJoinRequest, joinTrip, type JoinTripInput } from './joinTrip'

type Snapshot = ReturnType<ReturnType<typeof useQueryClient>['getQueriesData']>

// Flips `requestedByMe` on the cards and the detail at once, so the button changes without waiting
function usePatchTrip(tripId: string) {
  const queryClient = useQueryClient()
  const patch = async (change: Partial<TripDto>): Promise<{ snapshot: Snapshot }> => {
    await queryClient.cancelQueries({ queryKey: tripKeys.all })
    const snapshot = queryClient.getQueriesData({ queryKey: tripKeys.all })
    const patchOne = (trip: TripDto) => (trip.id === tripId ? { ...trip, ...change } : trip)
    queryClient.setQueriesData<PageResponse<TripDto>>({ queryKey: tripKeys.lists() }, (data) =>
      data && { ...data, content: data.content.map(patchOne) },
    )
    queryClient.setQueriesData<TripDto>({ queryKey: [...tripKeys.all, 'detail'] }, (data) => data && patchOne(data))
    return { snapshot }
  }
  const rollback = (snapshot: Snapshot | undefined) =>
    snapshot?.forEach(([key, data]) => queryClient.setQueryData(key, data))
  const refetch = () => queryClient.invalidateQueries({ queryKey: tripKeys.all })
  return { patch, rollback, refetch }
}

export function useJoinTrip(tripId: string) {
  const { patch, rollback, refetch } = usePatchTrip(tripId)
  return useMutation({
    mutationFn: (input: JoinTripInput) => joinTrip(tripId, input),
    onMutate: () => patch({ requestedByMe: true }),
    onError: (_error, _input, context) => rollback(context?.snapshot),
    onSettled: refetch,
  })
}

export function useCancelJoinRequest(tripId: string) {
  const { patch, rollback, refetch } = usePatchTrip(tripId)
  return useMutation({
    mutationFn: () => cancelJoinRequest(tripId),
    onMutate: () => patch({ requestedByMe: false }),
    onError: (_error, _vars, context) => rollback(context?.snapshot),
    onSettled: refetch,
  })
}
