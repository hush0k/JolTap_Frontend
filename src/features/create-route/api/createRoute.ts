import { uploadImages } from "@/entities/media"
import { apiClient } from "@/shared/api"
import { env } from "@/shared/config"
import type { Expense, RouteFormData } from "../model/types"
import { parseAmount, toIsoDate } from "../model/validation"

// Endpoints and bodies follow RouteCreateDto and Food/Apartment/Transportation/Ticket/OtherCreateDto in OpenAPI.
// Routes live outside the /api/v1 prefix: /api/routes
const config = { baseURL: env.apiRootUrl }

const optional = (value: string) => value.trim() || undefined
const optionalNumber = (value: string) => parseAmount(value) ?? undefined

function routeBody(data: RouteFormData) {
    const points = data.path.filter((p) => p.lat.trim() && p.lng.trim())
    return {
        name: data.name.trim(),
        difficulty: data.difficulty || undefined,
        countryId: data.country || undefined,
        cityId: data.city || undefined,
        startedAt: toIsoDate(data.startedAt),
        endedAt: toIsoDate(data.endedAt),
        travelersCount: data.travelers,
        distanceKilometers: optionalNumber(data.distanceKm),
        path: points.length >= 2
            ? points.map((p) => ({ lat: Number(p.lat.replace(",", ".")), lng: Number(p.lng.replace(",", ".")) }))
            : undefined,
        description: optional(data.description),
    }
}

function expenseRequest(expense: Expense): { path: string; body: Record<string, unknown> } {
    const common = {
        name: expense.name.trim(),
        website: optional(expense.website),
        phoneNumber: optional(expense.phone),
        description: optional(expense.description),
        price: optionalNumber(expense.price),
        currency: expense.currency,
    }
    switch (expense.category) {
        case "FOOD":
            return {
                path: "foods",
                body: {
                    ...common,
                    foodPlaceType: expense.foodPlaceType || undefined,
                    food: optional(expense.food),
                    rating: expense.rating ? Number(expense.rating) : undefined,
                },
            }
        case "APARTMENT":
            return {
                path: "apartments",
                body: {
                    ...common,
                    accommodationType: expense.accommodationType || undefined,
                    mealPlan: expense.mealPlan || undefined,
                    numberOfNights: expense.nights,
                    numberOfGuests: expense.guests,
                },
            }
        case "TRANSPORTATION":
            return {
                path: "transportations",
                body: {
                    ...common,
                    transportType: expense.transportType || undefined,
                    fuelType: expense.fuelType || undefined,
                    cityFromId: expense.cityFromId || undefined,
                    cityToId: expense.cityToId || undefined,
                    roundTrip: expense.roundTrip,
                    distanceKm: expense.distanceKm ? Math.round(optionalNumber(expense.distanceKm) ?? 0) : undefined,
                },
            }
        case "TICKET":
            return { path: "tickets", body: { ...common, quantity: expense.quantity } }
        case "OTHER":
            return { path: "others", body: { ...common, otherExpenseType: expense.otherExpenseType || undefined } }
    }
}

// Remembers what is already saved, so a retry after a partial failure does not duplicate the route
export type RouteSubmission = {
    routeId: string | null
    done: Set<string>
}

export const newSubmission = (): RouteSubmission => ({ routeId: null, done: new Set() })

// Creates the route, then its expenses and photos. Throws if anything failed;
// calling it again with the same submission sends only what is still missing.
export async function createRoute(data: RouteFormData, submission: RouteSubmission): Promise<string> {
    if (!submission.routeId) {
        const { data: created } = await apiClient.post<{ id: string }>("/routes", routeBody(data), config)
        submission.routeId = created.id
    }
    const routeId = submission.routeId

    const jobs = [
        ...data.expenses.map((expense) => ({
            key: `expense:${expense.id}`,
            run: () => {
                const { path, body } = expenseRequest(expense)
                return apiClient.post(`/routes/${routeId}/${path}`, body, config)
            },
        })),
        // Photos: POST /routes/{routeId}/media, multipart "files", all in one request
        ...(data.images.length > 0
            ? [{ key: "media", run: () => uploadImages(`/routes/${routeId}/media`, data.images) }]
            : []),
    ].filter((job) => !submission.done.has(job.key))

    const results = await Promise.allSettled(
        jobs.map((job) => job.run().then(() => submission.done.add(job.key))),
    )
    if (results.some((result) => result.status === "rejected")) throw new Error("route-parts-failed")
    return routeId
}
