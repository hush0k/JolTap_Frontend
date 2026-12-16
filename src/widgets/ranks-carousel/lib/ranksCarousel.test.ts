import { expect, it } from 'vitest'
import { levelOfPoints, moveIndex, stateOf } from './ranksCarousel'

it('picks the rank by points and marks ranks around it', () => {
  expect(levelOfPoints(320)).toBe(3)
  expect(levelOfPoints(0)).toBe(1)
  expect(levelOfPoints(5000)).toBe(5)
  expect([stateOf(2, 3), stateOf(3, 3), stateOf(4, 3)]).toEqual(['open', 'current', 'locked'])
})

it('does not move past the first or last rank', () => {
  expect(moveIndex(0, -1)).toBe(0)
  expect(moveIndex(4, 1)).toBe(4)
  expect(moveIndex(2, 1)).toBe(3)
})
