import { describe, expect, it } from 'vitest'
import { isPasswordValid } from './passwordRules'

describe('isPasswordValid', () => {
  it('accepts a password meeting all rules', () => {
    expect(isPasswordValid('Abcdef1!')).toBe(true)
  })

  it.each([
    ['too short', 'Ab1!'],
    ['no uppercase', 'abcdef1!'],
    ['no digit', 'Abcdefg!'],
    ['no special character', 'Abcdefg1'],
    ['cyrillic letters only', 'Пароль12!'],
  ])('rejects: %s', (_name, password) => {
    expect(isPasswordValid(password)).toBe(false)
  })
})
