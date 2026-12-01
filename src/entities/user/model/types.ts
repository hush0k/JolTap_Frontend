import type { RankLevel } from '@/shared/ui/RankChip'

// ASSUMPTION: OpenAPI (http://localhost:8084/v3/api-docs) was unavailable,
// so this shape is not yet verified against the backend contract.
export type UserDto = {
  id: string
  username: string
  displayName: string | null
  avatarUrl: string | null
  // null until the user earns their first rank
  rank: { level: RankLevel; title: string } | null
  followersCount: number
  followingCount: number
  routesCount?: number
  // Points toward the next rank; absent at max level
  rankProgress?: { points: number; nextLevelPoints: number }
}

// Minimal fields needed to render a user in lists
export type UserSummary = Pick<UserDto, 'id' | 'username' | 'displayName' | 'avatarUrl' | 'rank'>
