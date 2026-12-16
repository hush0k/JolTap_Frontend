const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// Short relative time: "2h", "40 min", "3d" (narrow style of the active locale)
export function formatCommentDate(iso: string, locale: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const seconds = Math.max(0, Math.round((now.getTime() - then) / 1000))
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'always', style: 'narrow' })
  if (seconds < MINUTE) return rtf.format(0, 'second')
  if (seconds < HOUR) return rtf.format(-Math.trunc(seconds / MINUTE), 'minute')
  if (seconds < DAY) return rtf.format(-Math.trunc(seconds / HOUR), 'hour')
  if (seconds < 30 * DAY) return rtf.format(-Math.trunc(seconds / DAY), 'day')
  if (seconds < 365 * DAY) return rtf.format(-Math.trunc(seconds / (30 * DAY)), 'month')
  return rtf.format(-Math.trunc(seconds / (365 * DAY)), 'year')
}
