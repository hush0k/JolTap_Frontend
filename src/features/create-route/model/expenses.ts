import type { Category } from "./options"
import type { Expense, PathPoint } from "./types"

export function newExpense(category: Category): Expense {
    const base = {
        id: crypto.randomUUID(), name: "", price: "", currency: "KZT", website: "", phone: "", description: "",
    }
    switch (category) {
        case "FOOD": return { ...base, category, foodPlaceType: "", food: "", rating: "" }
        case "APARTMENT": return { ...base, category, accommodationType: "", mealPlan: "", nights: 1, guests: 1 }
        case "TRANSPORTATION":
            return { ...base, category, transportType: "", fuelType: "", cityFromId: "", cityToId: "", roundTrip: false, distanceKm: "" }
        case "TICKET": return { ...base, category, quantity: 1 }
        case "OTHER": return { ...base, category, otherExpenseType: "" }
    }
}

export const newPoint = (): PathPoint => ({ id: crypto.randomUUID(), lat: "", lng: "" })
