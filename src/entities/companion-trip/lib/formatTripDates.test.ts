import { describe, expect, it } from 'vitest'
import { formatTripDates } from './formatTripDates'

describe('formatTripDates', () => {
  it('collapses the month when the trip stays within one month', () => {
    expect(formatTripDates('2026-12-12', '2026-12-16', 'en')).toBe('12–16 Dec 2026')
  })

  it('shows both months when the trip crosses a month boundary', () => {
    expect(formatTripDates('2026-12-28', '2027-01-02', 'en')).toBe('Dec 28 – Jan 2 2027')
  })

  it('returns an empty string for an invalid date', () => {
    expect(formatTripDates('nope', '2026-12-16', 'en')).toBe('')
  })
})
