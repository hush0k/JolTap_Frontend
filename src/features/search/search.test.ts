import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { filterResults, splitMatch } from './lib/search'
import { RECENT_LIMIT, useRecentSearches } from './model/useRecentSearches'

const person = (id: string) => ({ id, name: `User ${id}`, avatarUrl: null })

describe('useRecentSearches', () => {
  beforeEach(() => localStorage.clear())

  it('puts the newest first, drops duplicates and caps the list', () => {
    const { result } = renderHook(() => useRecentSearches())
    act(() => {
      for (let i = 0; i <= RECENT_LIMIT; i++) result.current.add(person(String(i)))
    })
    act(() => result.current.add(person('3')))
    expect(result.current.items).toHaveLength(RECENT_LIMIT)
    expect(result.current.items[0].id).toBe('3')
    expect(new Set(result.current.items.map((p) => p.id)).size).toBe(RECENT_LIMIT)
  })

  it('removes one item, clears all and survives a remount', () => {
    const { result, unmount } = renderHook(() => useRecentSearches())
    act(() => result.current.add(person('a')))
    act(() => result.current.add(person('b')))
    act(() => result.current.remove('a'))
    unmount()
    const again = renderHook(() => useRecentSearches())
    expect(again.result.current.items.map((p) => p.id)).toEqual(['b'])
    act(() => again.result.current.clear())
    expect(again.result.current.items).toEqual([])
  })
})

describe('search helpers', () => {
  it('filters people by name or nickname, routes and places by title, ignoring case', () => {
    const pool = {
      people: [
        { id: '1', username: 'x.one', displayName: 'Алма Нурпеисова', avatarUrl: null, rank: null },
        { id: '2', username: 'алмас', displayName: null, avatarUrl: null, rank: null },
        { id: '3', username: 'other', displayName: 'Данияр', avatarUrl: null, rank: null },
      ],
      routes: [{ id: 'r', title: 'Большое Алматинское озеро', km: 12, days: null }],
      places: [{ id: 'p', name: 'Астана' }],
    }
    const found = filterResults('  алма ', pool)
    expect(found.people.map((p) => p.id)).toEqual(['1', '2'])
    expect(found.routes).toHaveLength(1)
    expect(found.places).toHaveLength(0)
  })

  it('splits the matching part for highlighting', () => {
    expect(splitMatch('Алматы', 'алма')).toEqual([
      { text: 'Алма', match: true },
      { text: 'ты', match: false },
    ])
    expect(splitMatch('Астана', '')).toEqual([{ text: 'Астана', match: false }])
  })
})
