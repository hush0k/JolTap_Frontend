import { describe, expect, it } from 'vitest'
import { displayNameOf, initialsOf } from './formatUser'

describe('displayNameOf', () => {
  it('returns the display name when it is set', () => {
    expect(displayNameOf({ displayName: 'Aigerim Sadykova', username: 'aigerim' })).toBe('Aigerim Sadykova')
  })

  it('falls back to the username when the display name is null', () => {
    expect(displayNameOf({ displayName: null, username: 'nomad_dan' })).toBe('nomad_dan')
  })

  it('falls back to the username when the display name is empty or whitespace', () => {
    expect(displayNameOf({ displayName: '', username: 'tengri' })).toBe('tengri')
    expect(displayNameOf({ displayName: '   ', username: 'tengri' })).toBe('tengri')
  })

  it('trims surrounding whitespace from the display name', () => {
    expect(displayNameOf({ displayName: '  Tengri Travel  ', username: 'tengri' })).toBe('Tengri Travel')
  })
})

describe('initialsOf', () => {
  it('uses the first letters of the first two words, in uppercase', () => {
    expect(initialsOf('Aigerim Sadykova')).toBe('AS')
    expect(initialsOf('anna maria petrova')).toBe('AM')
  })

  it('uses a single letter for a one-word name', () => {
    expect(initialsOf('tengri')).toBe('T')
  })

  it('ignores extra spaces between and around words', () => {
    expect(initialsOf('  Aigerim    Sadykova  ')).toBe('AS')
  })

  it('handles Cyrillic names', () => {
    expect(initialsOf('ерлан сәрсенбаев')).toBe('ЕС')
  })

  it('keeps a whole code point for names that start with an astral character', () => {
    expect(initialsOf('𝒜lice Smith')).toBe('𝒜S')
  })

  it('returns an empty string for a blank name', () => {
    expect(initialsOf('   ')).toBe('')
  })
})
