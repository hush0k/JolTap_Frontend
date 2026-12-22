import { levelOfRank, pointsToNextRank, type RankScale } from '@/shared/lib/rankScale'
import type { UserCounts, UserDto, UserResponse } from '../model/types'

export function toUserDto(user: UserResponse, counts: UserCounts, scale: RankScale): UserDto {
  const level = levelOfRank(user.rankId, scale)
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ')
  return {
    id: user.id,
    username: user.nickname,
    displayName: displayName || null,
    firstName: user.firstName,
    lastName: user.lastName,
    avatarUrl: user.avatar,
    cityId: user.cityId,
    // The rank name is not taken from the backend: it comes from i18n by level
    rank: level ? { level } : null,
    points: user.exp,
    rankProgress: pointsToNextRank(user.exp, user.rankId, scale),
    ...counts,
  }
}
