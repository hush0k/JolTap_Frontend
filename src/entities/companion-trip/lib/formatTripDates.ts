// "12–16 дек 2026" within one month, "28 дек – 2 янв 2027" across months; ISO dates (yyyy-mm-dd)
export function formatTripDates(startIso: string, endIso: string, locale: string): string {
  const start = new Date(`${startIso}T00:00:00`)
  const end = new Date(`${endIso}T00:00:00`)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return ''
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric' })
  const dayMonth = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
  const year = end.getFullYear()
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === year
  const month = new Intl.DateTimeFormat(locale, { month: 'short' })
  if (start.getTime() === end.getTime()) return `${dayMonth.format(end)} ${year}`
  if (sameMonth) return `${day.format(start)}–${day.format(end)} ${month.format(end)} ${year}`
  return `${dayMonth.format(start)} – ${dayMonth.format(end)} ${year}`
}
