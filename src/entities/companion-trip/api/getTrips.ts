import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import { toTripDto } from '../lib/toTripDto'
import type { CountryFacet, PopularDestination, TripDto, TripFilters, TripResponse, TripSort } from '../model/types'

// Spring reads repeated parameters (tags=A&tags=B), not tags[]=A
const config = { baseURL: env.apiRootUrl, paramsSerializer: { indexes: null } }

const sorts: Record<TripSort, string> = {
  newest: 'createdAt,desc',
  soonest: 'startDate,asc',
  cheapest: 'budgetPerPerson,asc',
}

// Empty values are dropped so the backend gets only the filters that are really set
export function filterParams(filters: TripFilters) {
  return {
    destination: filters.destination.trim() || undefined,
    countryId: filters.countryIds.length ? filters.countryIds : undefined,
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
    budgetMin: filters.budgetMin ?? undefined,
    budgetMax: filters.budgetMax ?? undefined,
    hasFreeSeats: filters.hasFreeSeats || undefined,
    minFreeSeats: filters.minFreeSeats > 0 ? filters.minFreeSeats : undefined,
    transportTypes: filters.transportTypes.length ? filters.transportTypes : undefined,
    tags: filters.tags.length ? filters.tags : undefined,
    mine: filters.mine || undefined,
  }
}

export async function getTrips(
  filters: TripFilters,
  sort: TripSort = 'newest',
  page = 0,
  size = 10,
): Promise<PageResponse<TripDto>> {
  const { data } = await apiClient.get<PageResponse<TripResponse>>('/companion/trips', {
    ...config,
    params: { ...filterParams(filters), page, size, sort: sorts[sort] },
  })
  return { ...data, content: data.content.map(toTripDto) }
}

// Trips per country under the current filters (the country filter itself is ignored by the backend)
export async function getFacets(filters: TripFilters): Promise<CountryFacet[]> {
  const params = { ...filterParams(filters), countryId: undefined }
  const { data } = await apiClient.get<CountryFacet[]>('/companion/trips/facets', { ...config, params })
  return data
}

export async function getPopularDestinations(limit = 5): Promise<PopularDestination[]> {
  const { data } = await apiClient.get<PopularDestination[]>('/companion/destinations/popular', { ...config, params: { limit } })
  return data
}

export async function getMyTrips(page = 0, size = 10): Promise<PageResponse<TripDto>> {
  const { data } = await apiClient.get<PageResponse<TripResponse>>('/companion/trips/my', { ...config, params: { page, size } })
  return { ...data, content: data.content.map(toTripDto) }
}

export async function getTrip(id: string): Promise<TripDto> {
  const { data } = await apiClient.get<TripResponse>(`/companion/trips/${encodeURIComponent(id)}`, config)
  return toTripDto(data)
}
