import { useQuery } from '@tanstack/react-query'
import { getMyRequests, getTripRequests } from './getRequests'
import { getMyTrips, getTrip, getTrips } from './getTrips'

export const tripKeys = {
  all: ['companion-trip'] as const,
  lists: () => [...tripKeys.all, 'list'] as const,
  list: (destination: string, page: number) => [...tripKeys.lists(), 'all', destination, page] as const,
  mine: (page: number) => [...tripKeys.lists(), 'mine', page] as const,
  myRequests: (page: number) => [...tripKeys.all, 'requests', 'my', page] as const,
  tripRequests: (tripId: string) => [...tripKeys.all, 'requests', 'trip', tripId] as const,
  detail: (id: string) => [...tripKeys.all, 'detail', id] as const,
}

export function useTrips(destination = '', page = 0) {
  return useQuery({ queryKey: tripKeys.list(destination, page), queryFn: () => getTrips({ destination, page }) })
}

export function useMyTrips(page = 0) {
  return useQuery({ queryKey: tripKeys.mine(page), queryFn: () => getMyTrips({ page }) })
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
