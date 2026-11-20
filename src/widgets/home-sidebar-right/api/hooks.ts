import { useQuery } from '@tanstack/react-query'
import { getMateSuggestions, getPopularRoutes, getTopTravelers } from './requests'

export const homeSidebarKeys = {
  top: ['home-sidebar', 'top-travelers'] as const,
  mates: ['home-sidebar', 'mate-suggestions'] as const,
  routes: ['home-sidebar', 'popular-routes'] as const,
}

export const useTopTravelers = () =>
  useQuery({ queryKey: homeSidebarKeys.top, queryFn: getTopTravelers })

export const useMateSuggestions = () =>
  useQuery({ queryKey: homeSidebarKeys.mates, queryFn: getMateSuggestions })

export const usePopularRoutes = () =>
  useQuery({ queryKey: homeSidebarKeys.routes, queryFn: getPopularRoutes })
