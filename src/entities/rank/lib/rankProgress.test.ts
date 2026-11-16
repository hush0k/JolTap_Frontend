import { describe, expect, it } from 'vitest'
import { rankProgress } from './rankProgress'

describe('rankProgress', () => {
  it('computes percent of xp to the next level', () => {
    expect(rankProgress(250, 1000)).toBe(25)
  })
  it('returns 100 when there is no next level', () => {
    expect(rankProgress(5000, null)).toBe(100)
  })
  it('returns 100 for the top level even when xp is 0', () => {
    expect(rankProgress(0, null)).toBe(100)
  })
  it('clamps to 0..100', () => {
    expect(rankProgress(-10, 100)).toBe(0)
    expect(rankProgress(500, 100)).toBe(100)
  })
  it('returns 0 when no xp has been earned yet', () => {
    expect(rankProgress(0, 1000)).toBe(0)
  })
  it('returns 100 when xp exactly reaches the next level threshold', () => {
    expect(rankProgress(1000, 1000)).toBe(100)
  })
  it('returns 100 when xp is past the next level threshold', () => {
    expect(rankProgress(1200, 1000)).toBe(100)
  })
  it('returns a fractional percent without rounding', () => {
    expect(rankProgress(1, 3)).toBeCloseTo(33.333, 3)
  })
  it('returns 0 for an invalid threshold', () => {
    expect(rankProgress(10, 0)).toBe(0)
    expect(rankProgress(10, -100)).toBe(0)
  })
  it('returns 0 when xp is not a finite number', () => {
    expect(rankProgress(Number.NaN, 1000)).toBe(0)
    expect(rankProgress(Number.POSITIVE_INFINITY, 1000)).toBe(0)
  })
})
