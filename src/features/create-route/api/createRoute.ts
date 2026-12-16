import { uploadImages } from "@/entities/media"
import { apiClient } from "@/shared/api"
import { env } from "@/shared/config"
import { type Difficulty, emptyRouteForm, type Expense, type RouteFormData } from "../model/types"
import { newPoint } from "../model/path"
import { parseAmount, parseDate, toIsoDate } from "../model/validation"

// Endpoints and bodies follow RouteCreateDto and Food/Apartment/Transportation/Ticket/OtherCreateDto in OpenAPI.
// Routes live outside the /api/v1 prefix: /api/routes
const config = { baseURL: env.apiRootUrl }

const optional = (value: string) => value.trim() || undefined
const optionalNumber = (value: string) => parseAmount(value) ?? undefined

// Fields shared by RouteCreateDto and RouteUpdateDto. A draft may hold a half-typed form,
// so a date or a path that is not complete yet is left out instead of being sent broken.
function routeBody(data: RouteFormData) {
    return {
        name: data.name.trim(),
        difficulty: data.difficulty || undefined,
        countryId: data.country || undefined,
        cityId: data.city || undefined,
        startedAt: parseDate(data.startedAt) ? toIsoDate(data.startedAt) : undefined,
        endedAt: parseDate(data.endedAt) ? toIsoDate(data.endedAt) : undefined,
        travelersCount: data.travelers,
        distanceKilometers: optionalNumber(data.distanceKm),
        path: data.path.length >= 2 ? data.path.map(({ lat, lng }) => ({ lat, lng })) : undefined,
        description: data.description.trim(),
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

// One form = one session. clientId makes the first POST safe to repeat, routeId switches later saves to PATCH;
// `done` remembers the parts already sent, so a retry after a partial failure does not duplicate them.
export type RouteSession = {
    clientId: string
    routeId: string | null
    done: Set<string>
}

export const newSession = (routeId: string | null = null): RouteSession => ({
    clientId: crypto.randomUUID(),
    routeId,
    done: new Set(),
})

// Creates the draft on the first call and updates it on the next ones
export async function saveDraftRoute(data: RouteFormData, session: RouteSession): Promise<string> {
    if (session.routeId) {
        await apiClient.patch(`/routes/${session.routeId}`, routeBody(data), config)
        return session.routeId
    }
    const fields = routeBody(data)
    const body = { ...fields, description: fields.description || undefined, clientId: session.clientId, status: "DRAFTED" }
    const { data: created } = await apiClient.post<{ id: string }>("/routes", body, config)
    session.routeId = created.id
    return created.id
}

// Saves the latest form state, sends expenses and photos, then publishes. Throws if anything failed;
// calling it again with the same session sends only what is still missing.
export async function publishRoute(data: RouteFormData, session: RouteSession): Promise<string> {
    const routeId = await saveDraftRoute(data, session)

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
    ].filter((job) => !session.done.has(job.key))

    const results = await Promise.allSettled(
        jobs.map((job) => job.run().then(() => session.done.add(job.key))),
    )
    if (results.some((result) => result.status === "rejected")) throw new Error("route-parts-failed")
    await apiClient.put(`/routes/${routeId}/publish`, undefined, config)
    return routeId
}

type RouteDraftResponse = {
    name?: string
    difficulty?: Difficulty
    countryId?: string
    cityId?: string
    startedAt?: string
    endedAt?: string
    travelersCount?: number
    distanceKilometers?: number
    path?: { lat: number; lng: number }[]
    description?: string
}

// YYYY-MM-DD → DD.MM.YYYY
const fromIsoDate = (value?: string) => (value ? value.split("-").reverse().join(".") : "")

// A saved draft as the form needs it (RouteResponseDto). Expenses and photos are not part of it.
export async function getRouteDraft(routeId: string): Promise<{ id: string; data: RouteFormData }> {
    const { data } = await apiClient.get<RouteDraftResponse>(`/routes/${routeId}`, config)
    return {
        id: routeId,
        data: {
            ...emptyRouteForm,
            name: data.name ?? "",
            difficulty: data.difficulty ?? "",
            country: data.countryId ?? "",
            city: data.cityId ?? "",
            startedAt: fromIsoDate(data.startedAt),
            endedAt: fromIsoDate(data.endedAt),
            travelers: data.travelersCount ?? 1,
            distanceKm: data.distanceKilometers ? String(data.distanceKilometers) : "",
            path: (data.path ?? []).map(({ lat, lng }) => newPoint(lat, lng)),
            description: data.description ?? "",
        },
    }
}
