import { describe, expect, it } from 'vitest'
import { shufflePages } from './shufflePages'

const page = (from: number, n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${from + i}` }))
const ids = (items: { id: string }[]) => items.map((i) => i.id)

describe('shufflePages', () => {
  it('mixes a page, repeats for the same seed and differs for another one', () => {
    const first = ids(shufflePages([page(0, 12)], 'a'))
    expect(first).not.toEqual(ids(page(0, 12)))
    expect(ids(shufflePages([page(0, 12)], 'a'))).toEqual(first)
    expect(ids(shufflePages([page(0, 12)], 'b'))).not.toEqual(first)
  })

  it('keeps earlier pages in place when a page is added or an item is removed', () => {
    const before = ids(shufflePages([page(0, 10)], 'a'))
    expect(ids(shufflePages([page(0, 10), page(10, 10)], 'a')).slice(0, 10)).toEqual(before)
    expect(ids(shufflePages([page(0, 10).slice(1)], 'a'))).toEqual(before.filter((id) => id !== 'p0'))
  })
})
