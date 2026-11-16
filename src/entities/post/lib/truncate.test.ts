import { describe, expect, it } from 'vitest'
import { needsTruncation, truncateText } from './truncate'

describe('truncateText', () => {
  it('returns short text unchanged', () => {
    expect(truncateText('Short text', 110)).toBe('Short text')
    expect(needsTruncation('Short text', 110)).toBe(false)
  })

  it('keeps text of exactly the limit length', () => {
    const text = 'a'.repeat(110)
    expect(truncateText(text, 110)).toBe(text)
  })

  it('cuts at a word boundary and adds an ellipsis', () => {
    expect(truncateText('one two three four', 10)).toBe('one two…')
  })

  it('keeps the last word when the limit falls exactly on its end', () => {
    expect(truncateText('one two three', 7)).toBe('one two…')
  })

  it('cuts a single long word hard', () => {
    expect(truncateText('abcdefghijkl', 5)).toBe('abcde…')
  })

  it('counts characters, not UTF-16 units', () => {
    expect(needsTruncation('🏔'.repeat(3), 3)).toBe(false)
    expect(needsTruncation('🏔'.repeat(4), 3)).toBe(true)
  })
})
