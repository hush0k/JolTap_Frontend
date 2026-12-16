import { expect, it } from 'vitest'
import { buildSteps, moveIndex, stateOf } from './ranksCarousel'

it('turns the backend scale into steps with levels by position', () => {
  expect(buildSteps([{ id: 'a', exp: 250 }, { id: 'b', exp: 700 }])).toEqual([
    { level: 1, threshold: 250 },
    { level: 2, threshold: 700 },
  ])
})

it('marks ranks around the current one, all locked without a rank', () => {
  expect([stateOf(2, 3), stateOf(3, 3), stateOf(4, 3)]).toEqual(['open', 'current', 'locked'])
  expect(stateOf(1, 0)).toBe('locked')
})

it('does not move past the first or last rank', () => {
  expect(moveIndex(0, -1, 6)).toBe(0)
  expect(moveIndex(5, 1, 6)).toBe(5)
  expect(moveIndex(2, 1, 6)).toBe(3)
})
