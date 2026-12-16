import { describe, expect, it } from 'vitest'
import { groupByDay } from './groupByDay'

const now = new Date(2026, 11, 16, 15, 0)
const at = (day: number, hour = 10) => ({ createdAt: new Date(2026, 11, day, hour).toISOString() })

describe('groupByDay', () => {
  it('splits into today, yesterday, this week and earlier, skipping empty buckets', () => {
    const result = groupByDay([at(16), at(15), at(12), at(1)], now)
    expect(result.map((group) => group.bucket)).toEqual(['today', 'yesterday', 'week', 'earlier'])
    expect(groupByDay([at(16)], now).map((group) => group.bucket)).toEqual(['today'])
  })
})
