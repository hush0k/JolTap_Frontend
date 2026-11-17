import { describe, expect, it } from 'vitest'
import { createSeededRng, hashString } from './seededRng'

describe('seededRng', () => {
  it('returns the same sequence for the same seed', () => {
    const a = createSeededRng(42)
    const b = createSeededRng(42)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })

  it('returns different sequences for different seeds', () => {
    expect(createSeededRng(1)()).not.toBe(createSeededRng(2)())
  })

  it('returns values in [0, 1)', () => {
    const rng = createSeededRng(7)
    for (let i = 0; i < 1000; i++) {
      const v = rng()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })

  it('hashes strings deterministically', () => {
    expect(hashString('a|b|c')).toBe(hashString('a|b|c'))
    expect(hashString('a|b|c')).not.toBe(hashString('a|b|d'))
  })
})
