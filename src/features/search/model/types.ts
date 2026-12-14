import type { UserSummary } from '@/entities/user'

export type SearchPerson = UserSummary
export type SearchRoute = { id: string; title: string; km: number | null; days: number | null }
export type SearchPlace = { id: string; name: string }
export type SearchResults = { people: SearchPerson[]; routes: SearchRoute[]; places: SearchPlace[] }

// A person the user opened from the results; shown as a chip in "Recent"
export type RecentPerson = { id: string; name: string; avatarUrl: string | null; username?: string }
