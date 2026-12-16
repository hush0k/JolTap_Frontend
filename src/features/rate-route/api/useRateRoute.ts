import { useMutation, useQueryClient } from '@tanstack/react-query'
import { applyRating, patchRouteCache } from '@/entities/route'
import { setRouteRating } from './rateRoute'

// Optimistic rating: the stars and the average change at once, the server answer replaces them,
// a failure rolls them back. Requests for one route run one after another.
export function useRateRoute(routeId: string) {
  const queryClient = useQueryClient()
  const mutationKey = ['route', 'rating', routeId]
  // 1 means only this request is in flight, so nothing newer would be overwritten
  const isLast = () => queryClient.isMutating({ mutationKey }) === 1
  return useMutation({
    mutationKey,
    scope: { id: `route-rating:${routeId}` },
    mutationFn: (rating: number | null) => setRouteRating(routeId, rating),
    onMutate: async (rating) => {
      const previous = patchRouteCache(queryClient, routeId, (route) => applyRating(route, rating))
      return { previous }
    },
    onSuccess: (state) => {
      // The optimistic value stays if the server sent no state back
      if (!isLast() || !state) return
      patchRouteCache(queryClient, routeId, (route) => ({
        ...route,
        myRating: state.myRating,
        rating: state.ratingsCount > 0 ? { avg: state.average, count: state.ratingsCount } : null,
      }))
    },
    onError: (_error, _rating, context) => {
      const previous = context?.previous
      if (isLast() && previous) {
        patchRouteCache(queryClient, routeId, (route) => ({ ...route, myRating: previous.myRating, rating: previous.rating }))
      }
    },
  })
}
