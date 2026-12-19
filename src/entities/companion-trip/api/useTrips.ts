import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { tokenStorage } from '@/shared/api'
import { getMyRequests, getTripRequests, getUnseenRequests } from './getRequests'
import { getFacets, getMyTrips, getPopularDestinations, getTrip, getTrips } from './getTrips'
import type { TripFilters, TripSort } from '../model/types'

export const tripKeys = {
  all: ['companion-trip'] as const,
  lists: () => [...tripKeys.all, 'list'] as const,
  list: (filters: TripFilters, sort: TripSort, page: number) => [...tripKeys.lists(), 'all', filters, sort, page] as const,
  facets: (filters: TripFilters) => [...tripKeys.all, 'facets', filters] as const,
  popular: () => [...tripKeys.all, 'popular'] as const,
  mine: (page: number) => [...tripKeys.lists(), 'mine', page] as const,
  myRequests: (page: number) => [...tripKeys.all, 'requests', 'my', page] as const,
  tripRequests: (tripId: string) => [...tripKeys.all, 'requests', 'trip', tripId] as const,
  unseen: () => [...tripKeys.all, 'requests', 'unseen'] as const,
  detail: (id: string) => [...tripKeys.all, 'detail', id] as const,
}

export function useTrips(filters: TripFilters, sort: TripSort = 'newest', page = 0) {
  return useQuery({
    queryKey: tripKeys.list(filters, sort, page),
    queryFn: () => getTrips(filters, sort, page),
    placeholderData: keepPreviousData,
  })
}

export function useFacets(filters: TripFilters) {
  return useQuery({ queryKey: tripKeys.facets(filters), queryFn: () => getFacets(filters), placeholderData: keepPreviousData })
}

export function usePopularDestinations(limit = 5) {
  return useQuery({ queryKey: [...tripKeys.popular(), limit], queryFn: () => getPopularDestinations(limit) })
}

export function useMyTrips(page = 0) {
  return useQuery({ queryKey: tripKeys.mine(page), queryFn: () => getMyTrips(page) })
}

export function useTrip(id: string | undefined) {
  return useQuery({ queryKey: tripKeys.detail(id ?? ''), queryFn: () => getTrip(id as string), enabled: Boolean(id) })
}

export function useMyRequests(page = 0) {
  return useQuery({ queryKey: tripKeys.myRequests(page), queryFn: () => getMyRequests(page) })
}

export function useTripRequests(tripId: string | undefined) {
  return useQuery({
    queryKey: tripKeys.tripRequests(tripId ?? ''),
    queryFn: () => getTripRequests(tripId as string),
    enabled: Boolean(tripId),
  })
}

// Refreshed every minute: the stream endpoint is not used yet
export function useUnseenRequests() {
  return useQuery({ queryKey: tripKeys.unseen(), queryFn: getUnseenRequests, refetchInterval: 60_000, enabled: tokenStorage.hasSession() })
}
