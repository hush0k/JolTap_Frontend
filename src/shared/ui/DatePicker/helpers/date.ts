// Все даты — локальная полночь, время не используем

export const YEARS_PER_PAGE = 12
const DAYS_IN_GRID = 42

export type MonthView = {
    year: number
    // 0–11, как в Date
    month: number
}

function makeDate(year: number, month: number, day: number) {
    const date = new Date(year, month, day)
    const isReal = date.getFullYear() === year && date.getMonth() === month && date.getDate() === day
    return isReal ? date : null
}

// ДД.ММ.ГГГГ → Date; несуществующая дата → null
export function parseDisplay(value: string) {
    const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)
    return match ? makeDate(Number(match[3]), Number(match[2]) - 1, Number(match[1])) : null
}

// ГГГГ-ММ-ДД → Date
export function parseIso(value?: string | number) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ""))
    return match ? makeDate(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null
}

const pad = (n: number) => String(n).padStart(2, "0")

export function formatDisplay(date: Date) {
    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`
}

// Оставляем только цифры и расставляем точки: 01.02.2000
export function formatTyped(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 8)
    return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join(".")
}

export function today() {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function isSameDay(a: Date | null, b: Date | null) {
    return !!a && !!b && a.getTime() === b.getTime()
}

export function addDays(date: Date, days: number) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function isInRange(date: Date, min: Date | null, max: Date | null) {
    return (!min || date >= min) && (!max || date <= max)
}

export function clampDate(date: Date, min: Date | null, max: Date | null) {
    if (min && date < min) return min
    if (max && date > max) return max
    return date
}

export function shiftMonth({ year, month }: MonthView, delta: number): MonthView {
    const date = new Date(year, month + delta, 1)
    return { year: date.getFullYear(), month: date.getMonth() }
}

// Есть ли в месяце хоть один день внутри диапазона
export function isMonthInRange({ year, month }: MonthView, min: Date | null, max: Date | null) {
    const first = new Date(year, month, 1)
    const last = new Date(year, month + 1, 0)
    return (!min || last >= min) && (!max || first <= max)
}

export function isYearInRange(year: number, min: Date | null, max: Date | null) {
    return (!min || year >= min.getFullYear()) && (!max || year <= max.getFullYear())
}

// Сетка месяца: 6 недель с понедельника, с хвостами соседних месяцев
export function buildMonthGrid({ year, month }: MonthView) {
    const first = new Date(year, month, 1)
    const offset = (first.getDay() + 6) % 7
    return Array.from({ length: DAYS_IN_GRID }, (_, i) => new Date(year, month, 1 - offset + i))
}

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1)

export function formatMonthTitle({ year, month }: MonthView, locale: string) {
    const name = new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(year, month, 1))
    return `${capitalize(name)} ${year}`
}

// Пн, Вт, … — 1 января 2024 года было понедельником
export function weekdayNames(locale: string) {
    const format = new Intl.DateTimeFormat(locale, { weekday: "short" })
    return Array.from({ length: 7 }, (_, i) => capitalize(format.format(new Date(2024, 0, 1 + i))))
}

export function formatLongDate(date: Date, locale: string) {
    return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(date)
}
