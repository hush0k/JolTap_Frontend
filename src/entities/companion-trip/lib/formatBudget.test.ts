import { expect, it } from 'vitest'
import { formatBudget } from './formatBudget'

it('groups thousands with non-breaking spaces and adds the tenge sign', () => {
  expect(formatBudget(45000)).toBe('~45\u00a0000\u00a0₸')
  expect(formatBudget(900)).toBe('~900\u00a0₸')
})
