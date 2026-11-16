const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// Relative time like "2 hours ago" / "yesterday" in the active locale.
export function formatPostDate(iso: string, locale: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const diff = Math.round((then - now.getTime()) / 1000)
  const abs = Math.abs(diff)

  if (abs < MINUTE) return rtf.format(0, 'second')
  if (abs < HOUR) return rtf.format(Math.trunc(diff / MINUTE), 'minute')
  if (abs < DAY) return rtf.format(Math.trunc(diff / HOUR), 'hour')
  if (abs < 7 * DAY) return rtf.format(Math.trunc(diff / DAY), 'day')
  if (abs < 30 * DAY) return rtf.format(Math.trunc(diff / (7 * DAY)), 'week')
  if (abs < 365 * DAY) return rtf.format(Math.trunc(diff / (30 * DAY)), 'month')
  return rtf.format(Math.trunc(diff / (365 * DAY)), 'year')
}
