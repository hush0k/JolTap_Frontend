import { describe, expect, it } from 'vitest'
import { needsStoryTruncation, STORY_LIMIT_DESKTOP, STORY_LIMIT_MOBILE, truncateStory } from './truncateStory'

describe('truncateStory', () => {
  it('returns short text unchanged', () => {
    expect(truncateStory('Short story', 170)).toBe('Short story')
    expect(needsStoryTruncation('Short story', 170)).toBe(false)
  })

  it('keeps text of exactly the limit length', () => {
    const text = 'a'.repeat(170)
    expect(truncateStory(text, 170)).toBe(text)
    expect(needsStoryTruncation(text, 170)).toBe(false)
  })

  it('returns an empty string unchanged', () => {
    expect(truncateStory('', 170)).toBe('')
    expect(needsStoryTruncation('', 170)).toBe(false)
  })

  it('cuts at a word boundary and adds an ellipsis', () => {
    expect(truncateStory('one two three four', 10)).toBe('one two…')
  })

  it('keeps the last word when the limit falls exactly on its end', () => {
    expect(truncateStory('one two three', 7)).toBe('one two…')
  })

  it('drops a partial word when the limit falls inside it', () => {
    expect(truncateStory('one two three', 8)).toBe('one two…')
    expect(truncateStory('one two three', 9)).toBe('one two…')
  })

  it('cuts a single long word hard', () => {
    expect(truncateStory('abcdefghij', 4)).toBe('abcd…')
  })

  it('moves the cut back to the space when a long word starts inside the limit', () => {
    expect(truncateStory('hi abcdefghijkl', 6)).toBe('hi…')
  })

  it('cuts hard when the first word is longer than the limit', () => {
    expect(truncateStory('abcdefghij klm', 5)).toBe('abcde…')
  })

  it('trims trailing whitespace before the ellipsis', () => {
    expect(truncateStory('one two  three', 8)).toBe('one two…')
  })

  it('collapses the cut at a run of spaces', () => {
    expect(truncateStory('one   two three', 6)).toBe('one…')
  })

  it('drops the word that starts right after the limit', () => {
    expect(truncateStory('one two three', 4)).toBe('one…')
  })

  it('counts code points, not UTF-16 units, for emoji', () => {
    const emoji = '😀'.repeat(170)
    expect(needsStoryTruncation(emoji, 170)).toBe(false)
    expect(truncateStory(emoji, 170)).toBe(emoji)
    expect(truncateStory('😀😀😀', 2)).toBe('😀😀…')
  })

  it('handles Cyrillic text at a word boundary', () => {
    expect(truncateStory('Привет всем друзья', 12)).toBe('Привет всем…')
  })

  it('truncates a text one character over the limit with spaces', () => {
    const text = `${'word '.repeat(34)}x`
    const result = truncateStory(text, 170)
    expect(result.endsWith('…')).toBe(true)
    expect(result).not.toMatch(/x…$/)
    expect(Array.from(result).length).toBeLessThanOrEqual(171)
  })

  it('produces at most limit characters plus the ellipsis for long text', () => {
    const text = 'lorem ipsum dolor sit amet '.repeat(20)
    const result = truncateStory(text, STORY_LIMIT_MOBILE)
    expect(Array.from(result.slice(0, -1)).length).toBeLessThanOrEqual(STORY_LIMIT_MOBILE)
    expect(result.endsWith('…')).toBe(true)
  })

  it('exposes the mobile and desktop limits', () => {
    expect(STORY_LIMIT_MOBILE).toBe(170)
    expect(STORY_LIMIT_DESKTOP).toBe(250)
  })
})
