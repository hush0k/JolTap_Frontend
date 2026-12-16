import { expect, it } from 'vitest'
import { displayToIso, isoToDisplay } from './dates'

it('converts between the picker format and ISO, ignoring incomplete input', () => {
  expect(displayToIso('12.12.2026')).toBe('2026-12-12')
  expect(isoToDisplay('2026-12-12')).toBe('12.12.2026')
  expect(displayToIso('12.12.20')).toBe('')
})
