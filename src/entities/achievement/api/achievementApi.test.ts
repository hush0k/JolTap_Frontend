import { describe, expect, it } from 'vitest'
import type { UserAchievementResponse } from '../model/types'
import { toAchievements } from './achievementApi'

const item = (id: string, isAchieved: boolean, achievedAt: string | null): UserAchievementResponse => ({
  id: `ua-${id}`,
  userId: 'u1',
  achievement: { id, name: id, description: null, level: 1, exp: 50, image: null },
  completedCount: 1,
  isAchieved,
  achievedAt,
})

describe('toAchievements', () => {
  it('keeps only earned achievements, newest first', () => {
    const result = toAchievements([
      item('old', true, '2026-01-01T00:00:00Z'),
      item('open', false, null),
      item('new', true, '2026-09-01T00:00:00Z'),
    ])

    expect(result.map((a) => a.id)).toEqual(['new', 'old'])
  })
})
