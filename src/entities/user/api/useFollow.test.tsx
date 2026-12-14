import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { env } from '@/shared/config'
import { setMockSession } from '@/shared/api'
import { server } from '@/shared/api/mocks/server'
import { userHandlers } from '@/entities/user/mocks'
import { followUser } from './follow'
import { useFollow } from './useFollow'

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
)

const ready = async () => {
  const hook = renderHook(() => useFollow(), { wrapper })
  await waitFor(() => expect(hook.result.current.isReady).toBe(true))
  return hook
}

describe('useFollow', () => {
  beforeEach(() => {
    setMockSession('u1')
    server.use(...userHandlers)
  })

  it('marks the user as followed right away and keeps it after the refetch', async () => {
    const { result } = await ready()
    act(() => result.current.follow('u2'))
    await waitFor(() => expect(result.current.isFollowing('u2')).toBe(true))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(result.current.isFollowing('u2')).toBe(true)
  })

  it('treats 409 (already following) as success', async () => {
    server.use(http.post(`${env.apiRootUrl}/followers`, () => HttpResponse.json({}, { status: 409 })))
    await expect(followUser('u3')).resolves.toBeUndefined()
  })

  it('rolls back when the request fails', async () => {
    server.use(http.post(`${env.apiRootUrl}/followers`, () => HttpResponse.json({}, { status: 500 })))
    const { result } = await ready()
    act(() => result.current.follow('u4'))
    await waitFor(() => expect(result.current.isFollowing('u4')).toBe(false))
  })
})
