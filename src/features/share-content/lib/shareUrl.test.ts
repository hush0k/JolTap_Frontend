import { describe, expect, it } from 'vitest'
import { buildShareUrl, parseSharedParams } from './shareUrl'

describe('share link', () => {
  it('builds a link that parses back to the same publication', () => {
    const url = new URL(buildShareUrl('route', 'r 1', 'https://joltap.kz'))
    expect(url.origin + url.pathname).toBe('https://joltap.kz/')
    expect(parseSharedParams(url.searchParams)).toEqual({ kind: 'route', id: 'r 1' })
  })

  it('ignores a query without a shared publication', () => {
    expect(parseSharedParams(new URLSearchParams('tab=nearby'))).toBeNull()
  })
})
