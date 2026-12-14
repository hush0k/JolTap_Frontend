import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { setMockSession } from '@/shared/api'
import { server } from '@/shared/api/mocks/server'
import { currentUserFixture, userHandlers } from '@/entities/user/mocks'
import { useCurrentUser } from './useUser'

const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('useCurrentUser', () => {
  beforeEach(() => setMockSession('u1'))

  it('loads the signed-in user by the id in the access token', async () => {
    server.use(...userHandlers)
    const { result } = renderHook(() => useCurrentUser(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual(currentUserFixture)
  })

  it('supports a user without a rank', async () => {
    setMockSession('u4')
    server.use(...userHandlers)
    const { result } = renderHook(() => useCurrentUser(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.rank).toBeNull()
  })

  it('is pending before the response arrives and has no data yet', () => {
    server.use(http.get('*/users/:id', () => new Promise<never>(() => {})), ...userHandlers)
    const { result } = renderHook(() => useCurrentUser(), { wrapper: createWrapper() })

    expect(result.current.isPending).toBe(true)
    expect(result.current.data).toBeUndefined()
  })

  it('reports an error when the request fails', async () => {
    server.use(http.get('*/users/:id', () => HttpResponse.json({ message: 'Server error' }, { status: 500 })), ...userHandlers)
    const { result } = renderHook(() => useCurrentUser(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
