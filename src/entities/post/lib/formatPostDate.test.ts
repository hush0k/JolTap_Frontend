import { describe, expect, it } from 'vitest'
import { formatPostDate } from './formatPostDate'

const now = new Date('2026-06-15T12:00:00Z')
const ago = (seconds: number) => new Date(now.getTime() - seconds * 1000).toISOString()

describe('formatPostDate', () => {
  it('shows "now" for the last minute', () => {
    expect(formatPostDate(ago(20), 'en', now)).toBe('now')
  })

  it('uses minutes, hours and days', () => {
    expect(formatPostDate(ago(5 * 60), 'en', now)).toBe('5 minutes ago')
    expect(formatPostDate(ago(2 * 3600), 'en', now)).toBe('2 hours ago')
    expect(formatPostDate(ago(3 * 86400), 'en', now)).toBe('3 days ago')
  })

  it('says yesterday for one day', () => {
    expect(formatPostDate(ago(86400), 'en', now)).toBe('yesterday')
  })

  it('uses weeks, months and years for older posts', () => {
    expect(formatPostDate(ago(14 * 86400), 'en', now)).toBe('2 weeks ago')
    expect(formatPostDate(ago(90 * 86400), 'en', now)).toBe('3 months ago')
    expect(formatPostDate(ago(800 * 86400), 'en', now)).toBe('2 years ago')
  })

  it('follows the locale', () => {
    expect(formatPostDate(ago(2 * 3600), 'ru', now)).toContain('2 часа')
  })

  it('returns an empty string for an invalid date', () => {
    expect(formatPostDate('not-a-date', 'en', now)).toBe('')
  })
})
