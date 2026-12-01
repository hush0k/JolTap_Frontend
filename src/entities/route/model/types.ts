import type { RankLevel } from '@/shared/ui/RankChip'

// ASSUMPTION: OpenAPI (http://localhost:8084/v3/api-docs) was unavailable,
// so these shapes are not yet verified against the backend contract.
export type RouteAuthorRole = 'guide' | 'traveler'

export type RouteAuthor = {
  id: string
  displayName: string
  username: string
  avatarUrl: string | null
  role: RouteAuthorRole
  rank?: { level: RankLevel; title: string }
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

// ASSUMPTION: unverified (OpenAPI unavailable) — expense kind drives the item icon and pill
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

export type RoutePhoto = { id: string; url: string; alt: string | null }

export type RouteDifficulty = 'easy' | 'medium' | 'hard'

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
