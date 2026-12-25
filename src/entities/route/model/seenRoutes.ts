import { getTokenSubject, onSessionCleared, tokenStorage } from '@/shared/api'
import type { RouteSummaryDto } from './types'

// Routes the user has had on screen, kept for reading without a network
const KEY = 'jt.seenRoutes'
// Photos cached by service-worker.js
const MEDIA_CACHE = 'jt-media'
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000
const MAX_ROUTES = 100

type Store = { owner: string | null; items: { seenAt: number; route: RouteSummaryDto }[] }

function read(): Store {
  try {
    const store = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Store | null
    if (store) return { owner: store.owner, items: store.items.filter((i) => Date.now() - i.seenAt < MAX_AGE_MS) }
  } catch {
    // Storage is unavailable or broken: nothing was seen
  }
  return { owner: null, items: [] }
}

export function saveSeenRoute(route: RouteSummaryDto): void {
  const token = tokenStorage.getAccess()
  const current = token ? getTokenSubject(token) : null
  const store = read()
  // Another account signed in without a logout in between: never mix their routes
  const items = current && store.owner && current !== store.owner ? [] : store.items
  const previous = items.find((i) => i.route.id === route.id)?.route
  const next = [
    // A budget loaded earlier survives a later look at the collapsed card
    { seenAt: Date.now(), route: { ...route, budget: route.budget ?? previous?.budget ?? null } },
    ...items.filter((i) => i.route.id !== route.id),
  ].slice(0, MAX_ROUTES)
  try {
    localStorage.setItem(KEY, JSON.stringify({ owner: current ?? store.owner, items: next }))
  } catch {
    // Storage is full or unavailable: offline mode just has less to show
  }
}

// Newest first
export function listSeenRoutes(): RouteSummaryDto[] {
  // A deferred budget cannot be loaded offline
  return read().items.map(({ route }) => ({ ...route, budgetDeferred: false }))
}

export function clearSeenRoutes(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // nothing to do
  }
  globalThis.caches?.delete(MEDIA_CACHE).catch(console.error)
}

onSessionCleared(clearSeenRoutes)
