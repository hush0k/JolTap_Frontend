import type { UserResponse, UserSummary } from '@/entities/user'
import { levelOfRank, type RankScale } from '@/shared/lib/rankScale'

export function toSummary(user: UserResponse, scale: RankScale): UserSummary {
  const level = levelOfRank(user.rankId, scale)
  return {
    id: user.id,
    username: user.nickname,
    displayName: [user.firstName, user.lastName].filter(Boolean).join(' ') || null,
    avatarUrl: user.avatar,
    rank: level ? { level } : null,
  }
}
