const NBSP = ' '

const parseDay = (iso: string): Date | null => {
  const date = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

const monthName = (date: Date, locale: string, withDay: boolean): string => {
  const parts = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    month: 'long',
    ...(withDay ? { day: 'numeric' } : {}),
  }).formatToParts(date)
  return parts.find((p) => p.type === 'month')?.value ?? ''
}

// "25–27 сентября 2026", "30 сентября – 2 октября 2026", "28 декабря 2026 – 2 января 2027".
// Month is taken in the form used together with a day (genitive in Russian/Kazakh).
export function formatRouteDates(start: string, end: string, locale: string): string {
  const from = parseDay(start)
  const to = parseDay(end)
  if (!from || !to) return ''
  const d1 = from.getUTCDate()
  const d2 = to.getUTCDate()
  const m1 = monthName(from, locale, true)
  const m2 = monthName(to, locale, true)
  const y1 = from.getUTCFullYear()
  const y2 = to.getUTCFullYear()
  if (y1 !== y2) return `${d1} ${m1} ${y1} – ${d2} ${m2} ${y2}`
  if (start === end) return `${d1} ${m1} ${y1}`
  if (from.getUTCMonth() === to.getUTCMonth()) return `${d1}–${d2} ${m1} ${y1}`
  return `${d1} ${m1} – ${d2} ${m2} ${y1}`
}

// Plural category for i18n keys (ru: one/few/many, kk and en: one/other)
export function pluralCategory(count: number, locale: string): Intl.LDMLPluralRule {
  return new Intl.PluralRules(locale).select(count)
}

// "1 250 000 ₸": groups separated by a non-breaking space
export function formatMoney(amount: number, currency: string): string {
  const grouped = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
  const symbol = currency === 'KZT' ? '₸' : currency
  return `${grouped}${NBSP}${symbol}`
}

// One fraction digit with the locale decimal separator: "4,6" (ru, kk) or "4.6" (en)
export function formatRating(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value)
}

export function formatKm(km: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(km)
}
