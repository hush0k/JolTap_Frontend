import type { UserSummary } from '@/entities/user'

// UI models of the three blocks; built from backend lists (see lib/toSummary.ts)
export interface TopTravelerDto {
  user: UserSummary
  points: number
}

export interface MateSuggestionDto {
  user: UserSummary
}

// NOT IN BACKEND YET: rating and followers of a route, so both are optional
export interface PopularRouteDto {
  id: string
  title: string
  rating?: number
  followed?: number
}
