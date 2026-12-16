import { expect, it } from 'vitest'
import { emptyFilters } from '@/entities/companion-trip'
import { countActive, resetFilters } from './activeFilters'

it('counts groups once and keeps the search text on reset', () => {
  const filters = { ...emptyFilters, destination: 'Чарын', tags: ['HIKING', 'CITY'] as const, budgetMax: 60000, hasFreeSeats: true }
  expect(countActive({ ...filters, tags: [...filters.tags] })).toBe(3)
  expect(resetFilters({ ...filters, tags: [...filters.tags] })).toEqual({ ...emptyFilters, destination: 'Чарын' })
})
