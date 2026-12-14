import { useQuery } from '@tanstack/react-query'
import { useRankScale } from '@/shared/lib/rankScale'
import { toSummary } from '../lib/toSummary'
import type { MateSuggestionDto, PopularRouteDto, TopTravelerDto } from '../model/types'
import { getMateCandidates, getPopularRoutes, getTopTravelers } from './requests'

export const homeSidebarKeys = {
  top: ['home-sidebar', 'top-travelers'] as const,
  mates: ['home-sidebar', 'mate-suggestions'] as const,
  routes: ['home-sidebar', 'popular-routes'] as const,
}

export function useTopTravelers() {
  const scale = useRankScale()
  return useQuery({
    queryKey: homeSidebarKeys.top,
    queryFn: getTopTravelers,
    enabled: !scale.isPending,
    select: (users): TopTravelerDto[] => users.map((user) => ({ user: toSummary(user, scale.data ?? []), points: user.exp })),
  })
}

export function useMateSuggestions() {
  const scale = useRankScale()
  return useQuery({
    queryKey: homeSidebarKeys.mates,
    queryFn: getMateCandidates,
    enabled: !scale.isPending,
    select: (users): MateSuggestionDto[] => users.map((user) => ({ user: toSummary(user, scale.data ?? []) })),
  })
}

export const usePopularRoutes = () =>
  useQuery({
    queryKey: homeSidebarKeys.routes,
    queryFn: getPopularRoutes,
    select: (routes): PopularRouteDto[] => routes.map(({ id, name }) => ({ id, title: name })),
  })
