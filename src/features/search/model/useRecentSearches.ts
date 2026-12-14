import { useCallback, useRef, useState } from 'react'
import type { RecentPerson } from './types'

export const RECENT_STORAGE_KEY = 'jt-recent-searches'
export const RECENT_LIMIT = 6

function load(): RecentPerson[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? (parsed as RecentPerson[]).slice(0, RECENT_LIMIT) : []
  } catch {
    return []
  }
}

// People the user opened from the results, newest first, persisted in localStorage
export function useRecentSearches() {
  const [items, setItems] = useState(load)
  // Latest list, so several updates in one event do not overwrite each other
  const latest = useRef(items)

  const commit = useCallback((update: (current: RecentPerson[]) => RecentPerson[]) => {
    latest.current = update(latest.current)
    setItems(latest.current)
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(latest.current))
  }, [])

  const add = useCallback(
    (person: RecentPerson) => commit((list) => [person, ...list.filter((p) => p.id !== person.id)].slice(0, RECENT_LIMIT)),
    [commit],
  )
  const remove = useCallback((id: string) => commit((list) => list.filter((p) => p.id !== id)), [commit])
  const clear = useCallback(() => commit(() => []), [commit])

  return { items, add, remove, clear }
}
