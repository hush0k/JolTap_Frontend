import type { RankLevel } from '@/shared/ui/RankChip'

// UserResponseDto from the backend (GET /api/users/{id})
export type UserResponse = {
  id: string
  nickname: string
  firstName: string | null
  lastName: string | null
  // ISO 8601 date
  dateOfBirth: string | null
  avatar: string | null
  countryId: string | null
  cityId: string | null
  rankId: string | null
  // Total points
  exp: number
  language: string | null
  createdAt: string
  updatedAt: string
}

// NOT IN BACKEND YET (profile screen): taken from a mock endpoint, hidden when absent
export type ProfileExtraDto = {
  bio: string | null
  // Place in the global rating
  ratingPlace: number
  archetype: { name: string; hint: string }
  savedCount: number
}

// NOT IN BACKEND YET (profile overview tab): mock-only, like ProfileExtraDto
export type ProfileOverviewDto = {
  countries: { code: string; name: string }[]
  countriesTotal: number
  kmTotal: number
  daysTotal: number
  routesTotal: number
  // Days on the road per month (12 values), per year
  activity: { year: number; daysByMonth: number[] }[]
  likesReceived: number
}

// NOT IN BACKEND YET (profile achievements tab): rating and rank events, mock-only.
// Earned achievements are real (entities/achievement).
export type ProfileEventDto = {
  id: string
  type: 'rating' | 'rank'
  // ISO 8601 date-time
  date: string
  title: string
  text: string
  points: number | null
}

// Counters the backend has no field for: taken from the total of the related lists
export type UserCounts = { followersCount: number; followingCount: number; routesCount: number }

// UI model built from UserResponse + counters + the rank scale (see lib/toUserDto.ts)
export type UserDto = {
  id: string
  username: string
  displayName: string | null
  avatarUrl: string | null
  cityId?: string | null
  // null until the user earns their first rank
  rank: { level: RankLevel } | null
  followersCount: number
  followingCount: number
  routesCount?: number
  // Points toward the next rank; absent at max level
  rankProgress?: { points: number; nextLevelPoints: number }
}

// Minimal fields needed to render a user in lists
export type UserSummary = Pick<UserDto, 'id' | 'username' | 'displayName' | 'avatarUrl' | 'rank'>
