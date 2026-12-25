import { http, HttpResponse } from 'msw'
import { expect, test, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useOnline } from '../lib/useOnline'
import { apiClient } from './client'
import { server } from './mocks/server'
import { tokenStorage } from './tokenStorage'

test('keeps the session when the refresh request fails without a network', async () => {
  server.use(
    http.get('*/api/v1/anything', () => new HttpResponse(null, { status: 401 })),
    http.post('*/api/v1/auth/refresh', () => HttpResponse.error()),
  )
  tokenStorage.set({ accessToken: 'a', refreshToken: 'r' })
  await expect(apiClient.get('/anything')).rejects.toThrow()
  expect(tokenStorage.getRefresh()).toBe('r')
  tokenStorage.clear()
})

test('goes offline when the app origin is unreachable and recovers by itself', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const probe = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
  vi.stubGlobal('fetch', probe)
  server.use(http.get('*/api/v1/anything', () => HttpResponse.error()))
  const { result } = renderHook(() => useOnline())

  await act(() => apiClient.get('/anything').catch(() => {}))
  expect(result.current).toBe(false)

  probe.mockResolvedValue(new Response())
  await act(() => vi.advanceTimersByTimeAsync(5_000))
  expect(result.current).toBe(true)

  vi.unstubAllGlobals()
  vi.useRealTimers()
})

test('stays online when only the backend request fails', async () => {
  const probe = vi.fn().mockResolvedValue(new Response())
  vi.stubGlobal('fetch', probe)
  server.use(http.get('*/api/v1/anything', () => HttpResponse.error()))
  const { result } = renderHook(() => useOnline())

  await act(() => apiClient.get('/anything').catch(() => {}))
  expect(probe).toHaveBeenCalled()
  expect(result.current).toBe(true)

  vi.unstubAllGlobals()
})
