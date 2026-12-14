import type { Expense, RouteFormData } from "./types"
import { ROUTE_NAME_MAX } from "./types"

// Codes are keys of createRoute.errors in locales
export type ErrorCode = "required" | "tooLong" | "invalidDate" | "endBeforeStart" | "invalidNumber" | "invalidPath"
export type BasicsErrors = Partial<Record<"name" | "dates" | "distance" | "path", ErrorCode>>
// Error code by expense id and field
export type ExpenseErrors = Record<string, Partial<Record<"name" | "price" | "website" | "phone", ErrorCode>>>

// DD.MM.YYYY → Date, or null when it is not a real date
export function parseDate(value: string): Date | null {
    const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)
    if (!match) return null
    const [, d, m, y] = match.map(Number)
    const date = new Date(y, m - 1, d)
    return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? date : null
}

// DD.MM.YYYY → YYYY-MM-DD for the backend; undefined when empty
export function toIsoDate(value: string): string | undefined {
    const [d, m, y] = value.split(".")
    return value ? `${y}-${m}-${d}` : undefined
}

// Non-negative number typed by a human ("12,5" and "12.5" both work); null when empty or invalid
export function parseAmount(value: string): number | null {
    const normalized = value.trim().replace(",", ".")
    if (normalized === "") return null
    const number = Number(normalized)
    return Number.isFinite(number) && number >= 0 ? number : null
}

const isAmountOk = (value: string) => value.trim() === "" || parseAmount(value) !== null

export function validateBasics(data: RouteFormData): BasicsErrors {
    const errors: BasicsErrors = {}
    if (!data.name.trim()) errors.name = "required"
    else if (data.name.trim().length > ROUTE_NAME_MAX) errors.name = "tooLong"

    const start = data.startedAt ? parseDate(data.startedAt) : null
    const end = data.endedAt ? parseDate(data.endedAt) : null
    if ((data.startedAt && !start) || (data.endedAt && !end)) errors.dates = "invalidDate"
    else if (start && end && end < start) errors.dates = "endBeforeStart"

    if (!isAmountOk(data.distanceKm)) errors.distance = "invalidNumber"

    // Path is optional, but the backend wants at least two points when it is given
    if (data.path.length === 1) errors.path = "invalidPath"
    return errors
}

function validateExpense(expense: Expense) {
    const errors: ExpenseErrors[string] = {}
    if (!expense.name.trim()) errors.name = "required"
    if (!isAmountOk(expense.price)) errors.price = "invalidNumber"
    if (expense.website.length > 2048) errors.website = "tooLong"
    if (expense.phone.length > 50) errors.phone = "tooLong"
    return errors
}

export function validateExpenses(expenses: Expense[]): ExpenseErrors {
    const result: ExpenseErrors = {}
    for (const expense of expenses) {
        const errors = validateExpense(expense)
        if (Object.keys(errors).length > 0) result[expense.id] = errors
    }
    return result
}
