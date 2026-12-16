import { emptyFilters, type TripFilters } from '@/entities/companion-trip'

// How many filter groups differ from the defaults (the number in "Reset (5)")
export function countActive(filters: TripFilters): number {
  return [
    filters.countryIds.length > 0,
    filters.dateFrom !== '' || filters.dateTo !== '',
    filters.budgetMin !== null || filters.budgetMax !== null,
    filters.hasFreeSeats || filters.minFreeSeats > 0,
    filters.transportTypes.length > 0,
    filters.tags.length > 0,
  ].filter(Boolean).length
}

// The search text lives in its own field and is not part of the reset
export const resetFilters = (filters: TripFilters): TripFilters => ({ ...emptyFilters, destination: filters.destination })
