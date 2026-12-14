import { describe, expect, it } from 'vitest'
import { buildRankScale, levelOfRank, pointsToNextRank } from './rankScale'

const scale = buildRankScale([
  { id: 'b', exp: 500, image: null },
  { id: 'a', exp: 0, image: null },
  { id: 'c', exp: 1500, image: null },
])

describe('rankScale', () => {
  it('orders ranks by exp and derives the level from the position', () => {
    expect(levelOfRank('a', scale)).toBe(1)
    expect(levelOfRank('c', scale)).toBe(3)
  })
  it('returns null level for a missing or unknown rank', () => {
    expect(levelOfRank(null, scale)).toBeNull()
    expect(levelOfRank('zzz', scale)).toBeNull()
  })
  it('reports points toward the next rank and none at the top', () => {
    expect(pointsToNextRank(320, 'a', scale)).toEqual({ points: 320, nextLevelPoints: 500 })
    expect(pointsToNextRank(2000, 'c', scale)).toBeUndefined()
  })
})
