import { describe, expect, it } from 'vitest'
import { achievementArt, achievementTier } from './achievementArt'

describe('achievementArt', () => {
  it('maps seeded ids to their own glyph and category', () => {
    expect(achievementArt('00000000-0000-4000-b000-000000000007')).toEqual({ category: 'route', glyph: 'map' })
    expect(achievementArt('00000000-0000-4000-b000-000000000020')).toEqual({ category: 'exp', glyph: 'trophy' })
  })
  it('falls back to a neutral award for unknown ids', () => {
    expect(achievementArt('some-new-id')).toEqual({ category: 'other', glyph: 'award' })
  })
  it('clamps the level to a tier of 1..4', () => {
    expect([achievementTier(null), achievementTier(0), achievementTier(3), achievementTier(9)]).toEqual([1, 1, 3, 4])
  })
})
