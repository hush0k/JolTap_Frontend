import type { UploadedImage } from "@/entities/media"
import type { Category, Difficulty } from "./options"

export const ROUTE_NAME_MAX = 255
export const ROUTE_DESCRIPTION_MAX = 5000
export const ROUTE_MAX_IMAGES = 10
export const EXPENSE_DESCRIPTION_MAX = 2000

export type PathPoint = { id: string; lat: string; lng: string }

type ExpenseBase = {
    id: string
    name: string
    // Price as typed; empty = not given
    price: string
    currency: string
    website: string
    phone: string
    description: string
}

// One variant per backend category (Food/Apartment/Transportation/Ticket/Other CreateDto)
export type Expense = ExpenseBase & (
    | { category: "FOOD"; foodPlaceType: string; food: string; rating: string }
    | { category: "APARTMENT"; accommodationType: string; mealPlan: string; nights: number; guests: number }
    | {
        category: "TRANSPORTATION"
        transportType: string
        fuelType: string
        cityFromId: string
        cityToId: string
        roundTrip: boolean
        distanceKm: string
    }
    | { category: "TICKET"; quantity: number }
    | { category: "OTHER"; otherExpenseType: string }
)

export type RouteFormData = {
    name: string
    difficulty: Difficulty | ""
    country: string
    city: string
    // DD.MM.YYYY
    startedAt: string
    endedAt: string
    travelers: number
    distanceKm: string
    path: PathPoint[]
    expenses: Expense[]
    description: string
    images: UploadedImage[]
}

export const emptyRouteForm: RouteFormData = {
    name: "",
    difficulty: "",
    country: "",
    city: "",
    startedAt: "",
    endedAt: "",
    travelers: 1,
    distanceKm: "",
    path: [],
    expenses: [],
    description: "",
    images: [],
}

export type { Category, Difficulty }
