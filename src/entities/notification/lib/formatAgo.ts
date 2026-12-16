const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// "2 min" / "1 h" / "yesterday" in the active locale
export function formatAgo(iso: string, locale: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const diff = Math.round((then - now.getTime()) / 1000)
  const abs = Math.abs(diff)
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'narrow' })
  if (abs < MINUTE) return rtf.format(0, 'second')
  if (abs < HOUR) return rtf.format(Math.trunc(diff / MINUTE), 'minute')
  if (abs < DAY) return rtf.format(Math.trunc(diff / HOUR), 'hour')
  return rtf.format(Math.trunc(diff / DAY), 'day')
}
