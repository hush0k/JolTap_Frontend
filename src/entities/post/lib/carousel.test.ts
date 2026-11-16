import { describe, expect, it } from 'vitest'
import { canGoNext, canGoPrev, clampIndex, indexFromScroll, scrollLeftForIndex } from './carousel'

describe('carousel helpers', () => {
  it('clamps the index into range', () => {
    expect(clampIndex(-3, 5)).toBe(0)
    expect(clampIndex(2, 5)).toBe(2)
    expect(clampIndex(9, 5)).toBe(4)
    expect(clampIndex(1, 0)).toBe(0)
  })

  it('derives the index from the scroll position', () => {
    expect(indexFromScroll(0, 300, 5)).toBe(0)
    expect(indexFromScroll(140, 300, 5)).toBe(0)
    expect(indexFromScroll(160, 300, 5)).toBe(1)
    expect(indexFromScroll(5000, 300, 5)).toBe(4)
    expect(indexFromScroll(100, 0, 5)).toBe(0)
  })

  it('computes the scroll offset for an index', () => {
    expect(scrollLeftForIndex(2, 300, 5)).toBe(600)
    expect(scrollLeftForIndex(10, 300, 5)).toBe(1200)
  })

  it('knows the edges', () => {
    expect(canGoPrev(0)).toBe(false)
    expect(canGoPrev(1)).toBe(true)
    expect(canGoNext(4, 5)).toBe(false)
    expect(canGoNext(3, 5)).toBe(true)
  })
})
