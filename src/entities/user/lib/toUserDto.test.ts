import { describe, expect, it } from 'vitest'
import { toUserDto } from './toUserDto'
import type { UserResponse } from '../model/types'

const scale = [
  { id: 'r1', exp: 0 },
  { id: 'r2', exp: 500 },
]
const counts = { followersCount: 3, followingCount: 2, routesCount: 1 }
const base = {
  id: 'u1', nickname: 'aigerim', firstName: 'Aigerim', lastName: 'S', avatar: 'a.png', rankId: 'r1', exp: 320,
} as UserResponse

describe('toUserDto', () => {
  it('maps backend fields to the UI model with rank level and progress', () => {
    expect(toUserDto(base, counts, scale)).toMatchObject({
      username: 'aigerim',
      displayName: 'Aigerim S',
      avatarUrl: 'a.png',
      rank: { level: 1 },
      rankProgress: { points: 320, nextLevelPoints: 500 },
      followersCount: 3,
    })
  })
  it('has no display name or rank when the backend has none', () => {
    const user = toUserDto({ ...base, firstName: null, lastName: null, rankId: null }, counts, scale)
    expect(user.displayName).toBeNull()
    expect(user.rank).toBeNull()
  })
})
