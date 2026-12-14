import { levelOfRank, type RankScale } from '@/shared/lib/rankScale'
import type { UserBriefDto } from '@/shared/api'
import type { RouteAuthor, RouteDates, RouteDifficulty, RouteParts, RouteResponse, RouteSummaryDto } from '../model/types'
import { toBudget, type BudgetCategoryId } from './routeBudget'
import { pathToStops } from './routePath'

// What mapping a route needs besides the backend data
export type RouteContext = {
  scale: RankScale
  // Translated names of the budget categories
  categoryNames: Record<BudgetCategoryId, string>
  // City name of the route (the route only has an id)
  region: string | null
}

const DIFFICULTY: Record<string, RouteDifficulty> = { EASY: 'easy', MEDIUM: 'medium', HARD: 'hard', LEGENDARY: 'legendary' }

function toAuthor(user: UserBriefDto, scale: RankScale): RouteAuthor {
  const level = levelOfRank(user.rankId, scale)
  return {
    id: user.id,
    displayName: [user.firstName, user.lastName].filter(Boolean).join(' ') || user.nickname,
    username: user.nickname,
    avatarUrl: user.avatar,
    // NOT IN BACKEND YET: whether the author is a guide
    role: 'traveler',
    ...(level ? { rank: { level } } : {}),
  }
}

// Inclusive number of days; 1 when the dates are unknown
function durationDays({ start, end }: RouteDates | { start: string; end: string }): number {
  const days = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1
  return Number.isFinite(days) && days > 0 ? days : 1
}

export function toRouteDto(route: RouteResponse, parts: RouteParts, context: RouteContext): RouteSummaryDto {
  const dates = route.startedAt && route.endedAt ? { start: route.startedAt, end: route.endedAt } : null
  const people = route.travelersCount ?? 1
  return {
    id: route.id,
    title: route.name,
    author: toAuthor(route.user, context.scale),
    createdAt: route.createdAt,
    rating: route.rating ?? null,
    difficulty: DIFFICULTY[route.difficulty ?? ''] ?? 'medium',
    region: context.region ?? '',
    dates,
    durationDays: dates ? durationDays(dates) : 1,
    participants: people,
    distanceKm: route.distanceKilometers ?? 0,
    stops: pathToStops(route.id, route.path),
    photos: [...parts.media]
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      .map((m) => ({ id: m.id, url: m.fullUrl, thumbUrl: m.thumbUrl, alt: null })),
    story: route.description,
    budget: toBudget(parts, people, context.categoryNames),
    followersCount: route.followersCount ?? 0,
    savesCount: route.savesCount ?? 0,
    likesCount: route.likesCount ?? 0,
    commentsCount: route.commentsCount ?? 0,
    comments: route.comments ?? [],
    likedByMe: route.likedByMe ?? false,
    savedByMe: route.savedByMe ?? false,
    followedByMe: route.followedByMe ?? false,
    myRating: route.myRating ?? null,
  }
}
