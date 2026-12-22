import { useMutation, useQueryClient } from '@tanstack/react-query'
import { patchRouteCache, removeRouteFromCache, routeKeys } from '@/entities/route'
import { deleteRoute, updateRouteStory } from './manageRoute'

// The new story shows at once; a failure puts the old one back
export function useEditRoute(routeId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (story: string) => updateRouteStory(routeId, story),
    onMutate: async (story) => {
      await queryClient.cancelQueries({ queryKey: routeKeys.all })
      const previous = patchRouteCache(queryClient, routeId, (route) => ({ ...route, story: story || null }))
      return { previous }
    },
    onError: (_error, _story, context) => {
      const previous = context?.previous
      if (previous) patchRouteCache(queryClient, routeId, (route) => ({ ...route, story: previous.story }))
    },
  })
}

// The route leaves the feed and the profile at once; a failure brings it back
export function useDeleteRoute(routeId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => deleteRoute(routeId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: routeKeys.all })
      const snapshot = queryClient.getQueriesData({ queryKey: routeKeys.all })
      removeRouteFromCache(queryClient, routeId)
      return { snapshot }
    },
    onError: (_error, _vars, context) => context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data)),
  })
}
