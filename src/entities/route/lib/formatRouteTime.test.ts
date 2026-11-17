import { describe, expect, it } from 'vitest'
import { formatRouteTime } from './formatRouteTime'

const NOW = new Date('2026-11-17T12:00:00Z')
const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString()
const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const fmt = (iso: string, locale = 'en') => formatRouteTime(iso, locale, NOW)

describe('formatRouteTime', () => {
  it('says "now" for less than a minute', () => {
    expect(fmt(ago(30 * SECOND))).toBe('now')
    expect(fmt(NOW.toISOString())).toBe('now')
  })

  it('switches to minutes at exactly one minute', () => {
    expect(fmt(ago(59 * SECOND))).toBe('now')
    expect(fmt(ago(MINUTE))).toBe('1 minute ago')
    expect(fmt(ago(59 * MINUTE + 59 * SECOND))).toBe('59 minutes ago')
  })

  it('switches to hours at exactly one hour', () => {
    expect(fmt(ago(HOUR))).toBe('1 hour ago')
    expect(fmt(ago(2 * HOUR))).toBe('2 hours ago')
  })

  it('switches to days at exactly 24 hours and uses "yesterday"', () => {
    expect(fmt(ago(DAY))).toBe('yesterday')
    expect(fmt(ago(3 * DAY))).toBe('3 days ago')
    expect(fmt(ago(6 * DAY + 23 * HOUR))).toBe('6 days ago')
  })

  it('switches to weeks at seven days', () => {
    // numeric: 'auto' turns the value of 1 into "last week"
    expect(fmt(ago(7 * DAY))).toBe('last week')
    expect(fmt(ago(14 * DAY))).toBe('2 weeks ago')
  })

  it('switches to months at thirty days', () => {
    expect(fmt(ago(30 * DAY))).toBe('last month')
    expect(fmt(ago(60 * DAY))).toBe('2 months ago')
  })

  it('switches to years at 365 days', () => {
    expect(fmt(ago(365 * DAY))).toBe('last year')
    expect(fmt(ago(730 * DAY))).toBe('2 years ago')
  })

  it('formats future times', () => {
    expect(fmt(new Date(NOW.getTime() + 3 * HOUR).toISOString())).toBe('in 3 hours')
  })

  it('uses the active locale', () => {
    expect(fmt(ago(2 * HOUR), 'ru')).toBe('2 часа назад')
  })

  it('returns an empty string for an invalid date', () => {
    expect(fmt('not-a-date')).toBe('')
  })
})
