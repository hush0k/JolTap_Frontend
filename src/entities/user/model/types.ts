import type { RankLevel } from '@/shared/ui/RankChip'

// ASSUMPTION: OpenAPI (http://localhost:8084/v3/api-docs) was unavailable,
// so this shape is not yet verified against the backend contract.
export type UserDto = {
  id: string
  username: string
  displayName: string | null
  avatarUrl: string | null
  rank: { level: RankLevel; title: string }
  followersCount: number
  followingCount: number
  routesCount?: number
}

// Minimal fields needed to render a user in lists
export type UserSummary = Pick<UserDto, 'id' | 'username' | 'displayName' | 'avatarUrl' | 'rank'>
