import { describe, expect, it } from 'vitest'
import { buildMonthGrid, clampDate, formatDisplay, formatTyped, isInRange, parseDisplay, parseIso, shiftMonth } from './date'

describe('date helpers', () => {
  it('parses a valid display date', () => {
    expect(parseDisplay('15.03.2000')).toEqual(new Date(2000, 2, 15))
  })

  it('rejects non-existent dates', () => {
    expect(parseDisplay('31.02.2000')).toBeNull()
    expect(parseDisplay('garbage')).toBeNull()
    expect(parseIso('2000-13-01')).toBeNull()
  })

  it('formats and parses ISO dates', () => {
    expect(parseIso('2000-03-05')).toEqual(new Date(2000, 2, 5))
    expect(formatDisplay(new Date(2000, 2, 5))).toBe('05.03.2000')
  })

  it('inserts dots while typing and drops non-digits', () => {
    expect(formatTyped('0102')).toBe('01.02')
    expect(formatTyped('01a022000999')).toBe('01.02.2000')
  })

  it('checks and clamps ranges', () => {
    const min = new Date(2000, 0, 1)
    const max = new Date(2000, 11, 31)
    expect(isInRange(new Date(2001, 0, 1), min, max)).toBe(false)
    expect(clampDate(new Date(1999, 0, 1), min, max)).toBe(min)
    expect(clampDate(new Date(2001, 0, 1), min, max)).toBe(max)
  })

  it('shifts months across year boundaries', () => {
    expect(shiftMonth({ year: 2000, month: 11 }, 1)).toEqual({ year: 2001, month: 0 })
    expect(shiftMonth({ year: 2000, month: 0 }, -1)).toEqual({ year: 1999, month: 11 })
  })

  it('builds a 6-week grid starting on Monday', () => {
    const grid = buildMonthGrid({ year: 2024, month: 0 })
    expect(grid).toHaveLength(42)
    expect(grid[0]).toEqual(new Date(2024, 0, 1))
  })
})
