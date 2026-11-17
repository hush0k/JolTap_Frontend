import { describe, expect, it } from 'vitest'
import { formatKm, formatMoney, formatRating, formatRouteDates, pluralCategory } from './formatRoute'

describe('formatRouteDates', () => {
  it('formats a range inside one month in Russian', () => {
    expect(formatRouteDates('2026-09-25', '2026-09-27', 'ru')).toBe('25–27 сентября 2026')
  })

  it('formats a range across months', () => {
    expect(formatRouteDates('2026-09-30', '2026-10-02', 'ru')).toBe('30 сентября – 2 октября 2026')
  })

  it('formats a range across years', () => {
    expect(formatRouteDates('2026-12-28', '2027-01-02', 'ru')).toBe('28 декабря 2026 – 2 января 2027')
  })

  it('formats a single day', () => {
    expect(formatRouteDates('2026-10-03', '2026-10-03', 'ru')).toBe('3 октября 2026')
  })

  it('returns an empty string for invalid input', () => {
    expect(formatRouteDates('nope', '2026-10-03', 'ru')).toBe('')
  })

  it('returns an empty string when the end date is invalid', () => {
    expect(formatRouteDates('2026-10-03', '', 'ru')).toBe('')
  })

  it('returns an empty string for non zero-padded ISO dates', () => {
    expect(formatRouteDates('2026-9-25', '2026-09-27', 'ru')).toBe('')
  })

  it('uses the last day of February and the first of March in a common year', () => {
    expect(formatRouteDates('2026-02-28', '2026-03-01', 'ru')).toBe('28 февраля – 1 марта 2026')
  })

  it('keeps February 29 inside one month in a leap year', () => {
    expect(formatRouteDates('2028-02-28', '2028-02-29', 'ru')).toBe('28–29 февраля 2028')
  })

  it('crosses the year boundary on consecutive days', () => {
    expect(formatRouteDates('2026-12-31', '2027-01-01', 'ru')).toBe('31 декабря 2026 – 1 января 2027')
  })

  it('formats a range inside one month in English', () => {
    expect(formatRouteDates('2026-09-25', '2026-09-27', 'en')).toBe('25–27 September 2026')
  })

  it('formats a range across months and years in English', () => {
    expect(formatRouteDates('2026-09-30', '2026-10-02', 'en')).toBe('30 September – 2 October 2026')
    expect(formatRouteDates('2026-12-28', '2027-01-02', 'en')).toBe('28 December 2026 – 2 January 2027')
  })

  it('formats a range in Kazakh with the Kazakh month name', () => {
    expect(formatRouteDates('2026-09-25', '2026-09-27', 'kk')).toBe('25–27 қыркүйек 2026')
  })

  // Known bug: impossible calendar dates are accepted and silently rolled over
  // (2026-02-30 becomes 2 March). Expected to start passing once the input is validated.
  it.fails('rejects impossible calendar dates (known bug)', () => {
    expect(formatRouteDates('2026-02-30', '2026-02-30', 'ru')).toBe('')
  })
})

describe('pluralCategory', () => {
  it('uses one/few/many in Russian', () => {
    expect(pluralCategory(1, 'ru')).toBe('one')
    expect(pluralCategory(3, 'ru')).toBe('few')
    expect(pluralCategory(5, 'ru')).toBe('many')
    expect(pluralCategory(21, 'ru')).toBe('one')
  })

  it('handles Russian teens and zero as many, and 22-24 as few', () => {
    expect(pluralCategory(0, 'ru')).toBe('many')
    expect(pluralCategory(11, 'ru')).toBe('many')
    expect(pluralCategory(14, 'ru')).toBe('many')
    expect(pluralCategory(22, 'ru')).toBe('few')
    expect(pluralCategory(24, 'ru')).toBe('few')
    expect(pluralCategory(101, 'ru')).toBe('one')
    expect(pluralCategory(111, 'ru')).toBe('many')
  })

  it('uses one/other in English', () => {
    expect(pluralCategory(1, 'en')).toBe('one')
    expect(pluralCategory(2, 'en')).toBe('other')
  })

  it('uses one/other in Kazakh, with only 1 in the singular', () => {
    expect(pluralCategory(1, 'kk')).toBe('one')
    expect(pluralCategory(0, 'kk')).toBe('other')
    expect(pluralCategory(2, 'kk')).toBe('other')
    expect(pluralCategory(11, 'kk')).toBe('other')
  })
})

describe('formatMoney', () => {
  it('groups thousands with a non-breaking space and adds the tenge sign', () => {
    expect(formatMoney(1_250_000, 'KZT')).toBe('1 250 000 ₸')
    expect(formatMoney(950, 'KZT')).toBe('950 ₸')
  })

  it('formats zero and large amounts', () => {
    expect(formatMoney(0, 'KZT')).toBe('0 ₸')
    expect(formatMoney(10_000_000, 'KZT')).toBe('10 000 000 ₸')
  })

  it('rounds fractional amounts to whole tenge', () => {
    expect(formatMoney(1234.4, 'KZT')).toBe('1 234 ₸')
    expect(formatMoney(1234.5, 'KZT')).toBe('1 235 ₸')
  })

  it('falls back to the currency code', () => {
    expect(formatMoney(100, 'USD')).toBe('100 USD')
  })
})

describe('formatRating', () => {
  it('uses a decimal comma in Russian and a dot in English', () => {
    expect(formatRating(4.6, 'ru')).toBe('4,6')
    expect(formatRating(4.6, 'en')).toBe('4.6')
  })

  it('always shows one fraction digit', () => {
    expect(formatRating(5, 'ru')).toBe('5,0')
    expect(formatRating(5, 'en')).toBe('5.0')
  })

  it('formats zero', () => {
    expect(formatRating(0, 'ru')).toBe('0,0')
  })
})

describe('formatKm', () => {
  it('formats whole and fractional distances', () => {
    expect(formatKm(780, 'ru')).toBe('780')
    expect(formatKm(12.5, 'ru')).toBe('12,5')
  })

  it('formats zero, English decimals and grouped thousands', () => {
    expect(formatKm(0, 'ru')).toBe('0')
    expect(formatKm(12.5, 'en')).toBe('12.5')
    expect(formatKm(1234.5, 'ru')).toBe('1 234,5')
  })

  it('drops fraction digits beyond one place', () => {
    expect(formatKm(12.26, 'en')).toBe('12.3')
  })
})
