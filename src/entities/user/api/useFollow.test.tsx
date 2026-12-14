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
import type { UserProfile } from './getUser'
import { useFollow } from './useFollow'
import { userKeys } from './useUser'

const profile = (id: string, followersCount: number, followingCount: number) =>
  ({ user: { id }, counts: { followersCount, followingCount, routesCount: 0 } }) as UserProfile

// Both profiles are cached, as when the signed-in user (u1) looks at someone's page; the mock server remembers who u1 followed, so each test takes a new target
const setup = async (target: string) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  queryClient.setQueryData(userKeys.detail(target), profile(target, 10, 3))
  queryClient.setQueryData(userKeys.me, profile('u1', 5, 7))
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const hook = renderHook(() => useFollow(), { wrapper })
  await waitFor(() => expect(hook.result.current.isReady).toBe(true))
  const counts = () => ({
    followers: queryClient.getQueryData<UserProfile>(userKeys.detail(target))?.counts.followersCount,
    following: queryClient.getQueryData<UserProfile>(userKeys.me)?.counts.followingCount,
  })
  return { ...hook, counts }
}

describe('useFollow', () => {
  beforeEach(() => {
    setMockSession('u1')
    server.use(...userHandlers)
  })

  it('marks the user as followed and bumps both counters on the client', async () => {
    const { result, counts } = await setup('u2')
    act(() => result.current.follow('u2'))
    await waitFor(() => expect(result.current.isFollowing('u2')).toBe(true))
    expect(counts()).toEqual({ followers: 11, following: 8 })
  })

  it('rolls back the state and the counters when the request fails', async () => {
    server.use(http.post(`${env.apiRootUrl}/followers`, () => HttpResponse.json({}, { status: 500 })))
    const { result, counts } = await setup('u3')
    act(() => result.current.follow('u3'))
    await waitFor(() => expect(result.current.isFollowing('u3')).toBe(false))
    expect(counts()).toEqual({ followers: 10, following: 7 })
  })

  it('treats 409 (already following) as success', async () => {
    server.use(http.post(`${env.apiRootUrl}/followers`, () => HttpResponse.json({}, { status: 409 })))
    await expect(followUser('u3')).resolves.toBeUndefined()
  })
})
