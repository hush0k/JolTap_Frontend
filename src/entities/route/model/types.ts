import type { UserBriefDto } from '@/shared/api'
import type { RankLevel } from '@/shared/ui/RankChip'

// Backend DTOs (RouteResponseDto and the expense / media DTOs of /api/routes/{routeId}/...).
// NOT IN BACKEND YET: likes, saves and follows, so those fields are optional and absent in real responses.
export type Coordinate = { lat: number; lng: number }

export type RouteResponse = {
  id: string
  name: string
  user: UserBriefDto
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'LEGENDARY' | null
  countryId: string | null
  cityId: string | null
  // ISO 8601 dates
  startedAt: string | null
  endedAt: string | null
  travelersCount: number | null
  distanceKilometers: number | null
  path: Coordinate[] | null
  description: string | null
  createdAt: string
  updatedAt: string
  // Average is 0 while nobody has rated the route; myRating is null until the viewer rates it
  ratingAverage?: number
  ratingsCount?: number
  myRating?: number | null
  followersCount?: number
  savesCount?: number
  likesCount?: number
  commentsCount?: number
  comments?: RouteComment[]
  likedByMe?: boolean
  savedByMe?: boolean
  followedByMe?: boolean
}

export type RouteMediaResponse = { id: string; routeId: string; fullUrl: string; thumbUrl: string; position: number | null }

// Fields shared by every expense DTO
type ExpenseResponse = {
  id: string
  routeId: string
  name: string
  website: string | null
  phoneNumber: string | null
  description: string | null
  price: number | null
  currency: string | null
}

export type ApartmentResponse = ExpenseResponse & {
  accommodationType: string | null
  mealPlan: string | null
  numberOfNights: number | null
  numberOfGuests: number | null
}
export type FoodResponse = ExpenseResponse & { foodPlaceType: string | null; food: string | null; rating: number | null }
export type TransportationResponse = ExpenseResponse & {
  transportType: string | null
  fuelType: string | null
  roundTrip: boolean
  distanceKm: number | null
}
export type TicketResponse = ExpenseResponse & { quantity: number | null; totalPrice: number | null }
export type OtherResponse = ExpenseResponse & { otherExpenseType: string | null }

// Everything the backend keeps apart from the route itself
export type RouteParts = {
  media: RouteMediaResponse[]
  apartments: ApartmentResponse[]
  foods: FoodResponse[]
  transportations: TransportationResponse[]
  tickets: TicketResponse[]
  others: OtherResponse[]
}

// UI models built from the responses above (see lib/toRouteDto.ts)
export type RouteAuthorRole = 'guide' | 'traveler'

export type RouteAuthor = {
  id: string
  displayName: string
  username: string
  avatarUrl: string | null
  role: RouteAuthorRole
  rank?: { level: RankLevel }
}

export type RouteStopType = 'start' | 'viewpoint' | 'camp' | 'food' | 'sight' | 'finish'

export type RouteStop = {
  id: string
  name: string
  type: RouteStopType
  note: string | null
  lat: number
  lng: number
  // Distance from the start, km
  km: number
  // Local time of arrival, "HH:mm"
  time: string | null
}

export type RouteBudgetItemKind = 'fixed' | 'perPerson' | 'perDay' | 'estimate'

export type RouteBudgetLink = { title: string; url: string }

// Derived from the backend accommodation / transport / other-expense types; drives the item icon and pill
export type RouteExpenseKind =
  | 'car' | 'taxi' | 'rent' | 'plane' | 'train' | 'bus' | 'hotel' | 'apartment' | 'cottage'
  | 'hostel' | 'camping' | 'food' | 'ticket' | 'gear' | 'gift' | 'link' | 'phone' | 'cart'

export type RouteBudgetItem = {
  expenseKind: RouteExpenseKind
  id: string
  title: string
  kind: RouteBudgetItemKind
  lines: string[]
  // Human readable calculation, e.g. "3 x 15 000"
  calc: string | null
  // Author's own rating of the place/service, 1..5
  rating: number | null
  links: RouteBudgetLink[]
  amount: number
}

export type RouteBudgetCategory = {
  id: string
  name: string
  // Share of the total, 0..100
  pct: number
  items: RouteBudgetItem[]
}

export type RouteBudget = {
  total: number
  perPerson: number
  // ISO 4217, e.g. "KZT"
  currency: string
  people: number
  categories: RouteBudgetCategory[]
}

export type RouteComment = {
  id: string
  author: Pick<RouteAuthor, 'id' | 'displayName' | 'username' | 'avatarUrl'>
  text: string
  // ISO 8601 date-time
  createdAt: string
}

export type RoutePhoto = { id: string; url: string; thumbUrl?: string; alt: string | null }

export type RouteDifficulty = 'easy' | 'medium' | 'hard' | 'legendary'

export type RouteRatingSummary = { avg: number; count: number }

export type RouteDates = {
  // ISO 8601 dates (YYYY-MM-DD), inclusive
  start: string
  end: string
}

export type RouteSummaryDto = {
  id: string
  title: string
  author: RouteAuthor
  // ISO 8601 date-time
  createdAt: string
  rating: RouteRatingSummary | null
  difficulty: RouteDifficulty
  region: string
  dates: RouteDates | null
  durationDays: number
  participants: number
  distanceKm: number
  stops: RouteStop[]
  photos: RoutePhoto[]
  story: string | null
  budget: RouteBudget | null
  // The list does not carry expenses (6 requests per route): they load on demand, see useRouteBudget
  budgetDeferred?: boolean
  followersCount: number
  savesCount: number
  likesCount: number
  commentsCount: number
  comments: RouteComment[]
  likedByMe: boolean
  savedByMe: boolean
  followedByMe: boolean
  // The current user's own rating, 1..5
  myRating: number | null
}
