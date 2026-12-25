import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { tokenStorage } from '@/shared/api'
import { routeFixtures } from '../api/fixtures'
import { listSeenRoutes, saveSeenRoute } from './seenRoutes'

const [first, second] = routeFixtures
const signIn = (sub: string) => tokenStorage.set({ accessToken: `x.${btoa(JSON.stringify({ sub }))}.x`, refreshToken: 'r' })
const ids = () => listSeenRoutes().map((r) => r.id)

beforeEach(() => signIn('me'))
afterEach(() => {
  tokenStorage.clear()
  vi.useRealTimers()
})

test('lists seen routes newest first', () => {
  saveSeenRoute(first)
  saveSeenRoute(second)
  expect(ids()).toEqual([second.id, first.id])
})

test('forgets a route seven days after it was last seen', () => {
  vi.useFakeTimers()
  saveSeenRoute(first)
  vi.advanceTimersByTime(7 * 24 * 60 * 60 * 1000)
  expect(ids()).toEqual([])
})

test('clears routes when the session ends', () => {
  saveSeenRoute(first)
  tokenStorage.clear()
  expect(ids()).toEqual([])
})

test('drops the routes of a previous account', () => {
  saveSeenRoute(first)
  signIn('other')
  saveSeenRoute(second)
  expect(ids()).toEqual([second.id])
})
