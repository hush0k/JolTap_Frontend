import type { UserSummary } from '@/entities/user'

// ASSUMPTION: unverified — the backend has no endpoints for these blocks yet
export interface TopTravelerDto {
  user: UserSummary
  points: number
}

// ASSUMPTION: unverified
export interface MateSuggestionDto {
  user: UserSummary
  // Short reason, e.g. "3 общих маршрута"
  reason: string
}

// ASSUMPTION: unverified
export interface PopularRouteDto {
  id: string
  title: string
  rating: number
  followed: number
}
