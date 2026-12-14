import type { UserResponse } from '@/entities/user'
import { levelOfRank, type RankScale } from '@/shared/lib/rankScale'
import type { RouteHit } from '../api/requests'
import type { SearchPerson, SearchPlace, SearchResults, SearchRoute } from '../model/types'

const DAY_MS = 24 * 60 * 60 * 1000
const LIMIT = 3

export function toPerson(user: UserResponse, scale: RankScale): SearchPerson {
  const level = levelOfRank(user.rankId, scale)
  return {
    id: user.id,
    username: user.nickname,
    displayName: [user.firstName, user.lastName].filter(Boolean).join(' ') || null,
    avatarUrl: user.avatar,
    rank: level ? { level } : null,
  }
}

// Inclusive number of days, null when the dates are unknown
function daysBetween(start: string | null, end: string | null): number | null {
  if (!start || !end) return null
  const days = Math.round((Date.parse(end) - Date.parse(start)) / DAY_MS) + 1
  return Number.isFinite(days) && days > 0 ? days : null
}

export function toRoute(route: RouteHit): SearchRoute {
  return { id: route.id, title: route.name, km: route.distanceKilometers, days: daysBetween(route.startedAt, route.endedAt) }
}

const includes = (text: string | null | undefined, term: string) => (text ?? '').toLowerCase().includes(term)

export function filterResults(
  term: string,
  pool: { people: SearchPerson[]; routes: SearchRoute[]; places: SearchPlace[] },
): SearchResults {
  const q = term.trim().toLowerCase()
  return {
    people: pool.people.filter((p) => includes(p.displayName, q) || includes(p.username, q)).slice(0, LIMIT),
    routes: pool.routes.filter((r) => includes(r.title, q)).slice(0, LIMIT),
    places: pool.places.filter((p) => includes(p.name, q)).slice(0, LIMIT),
  }
}

export const isEmptyResults = (r: SearchResults) => !r.people.length && !r.routes.length && !r.places.length

// Splits text into plain and matching parts (case-insensitive) for highlighting
export function splitMatch(text: string, term: string): { text: string; match: boolean }[] {
  const q = term.trim()
  const at = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1
  if (at < 0) return [{ text, match: false }]
  return [
    { text: text.slice(0, at), match: false },
    { text: text.slice(at, at + q.length), match: true },
    { text: text.slice(at + q.length), match: false },
  ].filter((part) => part.text)
}
