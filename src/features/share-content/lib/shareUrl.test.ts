import { describe, expect, it } from 'vitest'
import { buildShareUrl, parseSharedParams } from './shareUrl'

describe('share link', () => {
  it('builds a link that parses back to the same publication', () => {
    const url = new URL(buildShareUrl('route', 'r 1', { origin: 'https://joltap.kz' }))
    expect(url.origin + url.pathname).toBe('https://joltap.kz/')
    expect(parseSharedParams(url.searchParams)).toEqual({ kind: 'route', id: 'r 1' })
  })

  it('points at the author’s profile when the author is given', () => {
    expect(buildShareUrl('post', 'p1', { authorId: 'u1', origin: 'https://joltap.kz' })).toBe('https://joltap.kz/users/u1?post=p1')
  })

  it('ignores a query without a shared publication', () => {
    expect(parseSharedParams(new URLSearchParams('tab=nearby'))).toBeNull()
  })
})
