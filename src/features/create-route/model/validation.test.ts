import { describe, expect, it } from "vitest";
import { newExpense, newPoint } from "./expenses";
import { emptyRouteForm } from "./types";
import { parseAmount, toIsoDate, validateBasics, validateExpenses } from "./validation";

const form = { ...emptyRouteForm, name: "Almaty trip" }

describe("validateBasics", () => {
    it("requires a name", () => {
        expect(validateBasics({ ...form, name: " " }).name).toBe("required")
        expect(validateBasics(form)).toEqual({})
    })

    it("rejects an end date before the start date", () => {
        expect(validateBasics({ ...form, startedAt: "10.05.2026", endedAt: "09.05.2026" }).dates).toBe("endBeforeStart")
        expect(validateBasics({ ...form, startedAt: "31.02.2026" }).dates).toBe("invalidDate")
    })

    it("needs at least two valid path points when a path is started", () => {
        const point = { ...newPoint(), lat: "43.2", lng: "76.9" }
        expect(validateBasics({ ...form, path: [point] }).path).toBe("invalidPath")
        expect(validateBasics({ ...form, path: [point, { ...point, id: "2", lat: "91" }] }).path).toBe("invalidPath")
        expect(validateBasics({ ...form, path: [point, { ...point, id: "2" }] }).path).toBeUndefined()
    })
})

describe("validateExpenses", () => {
    it("flags an expense without a name or with a broken price", () => {
        const expense = newExpense("TICKET")
        expect(validateExpenses([{ ...expense, price: "abc" }])[expense.id]).toEqual({ name: "required", price: "invalidNumber" })
        expect(validateExpenses([{ ...expense, name: "Museum", price: "12,5" }])).toEqual({})
    })
})

describe("helpers", () => {
    it("converts the typed date and amount", () => {
        expect(toIsoDate("05.03.2026")).toBe("2026-03-05")
        expect(parseAmount("12,5")).toBe(12.5)
        expect(parseAmount("-1")).toBeNull()
    })
})
