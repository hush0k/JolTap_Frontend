import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import { toTripDto } from '../lib/toTripDto'
import type { TripDto, TripResponse } from '../model/types'

const root = { baseURL: env.apiRootUrl }

export type GetTripsParams = { destination?: string; page?: number; size?: number }

async function load(path: string, params: Record<string, unknown>): Promise<PageResponse<TripDto>> {
  const { data } = await apiClient.get<PageResponse<TripResponse>>(path, { ...root, params })
  return { ...data, content: data.content.map(toTripDto) }
}

// All open trips, optionally filtered by destination
export function getTrips({ destination, page = 0, size = 10 }: GetTripsParams = {}) {
  return load('/companion/trips', { destination: destination || undefined, page, size })
}

// Trips created by the current user
export function getMyTrips({ page = 0, size = 10 }: GetTripsParams = {}) {
  return load('/companion/trips/my', { page, size })
}

export async function getTrip(id: string): Promise<TripDto> {
  const { data } = await apiClient.get<TripResponse>(`/companion/trips/${encodeURIComponent(id)}`, root)
  return toTripDto(data)
}
