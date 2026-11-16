import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/api/mocks/server'
import { currentUserFixture, userHandlers } from '@/entities/user/mocks'
import { useCurrentUser } from './useCurrentUser'

const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('useCurrentUser', () => {
  it('loads the signed-in user from /users/me', async () => {
    server.use(...userHandlers)
    const { result } = renderHook(() => useCurrentUser(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual(currentUserFixture)
  })

  it('supports a user without a rank', async () => {
    server.use(http.get('*/users/me', () => HttpResponse.json({ ...currentUserFixture, rank: null })))
    const { result } = renderHook(() => useCurrentUser(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.rank).toBeNull()
  })

  it('is pending before the response arrives and has no data yet', () => {
    server.use(http.get('*/users/me', () => new Promise<never>(() => {})))
    const { result } = renderHook(() => useCurrentUser(), { wrapper: createWrapper() })

    expect(result.current.isPending).toBe(true)
    expect(result.current.data).toBeUndefined()
  })

  it('reports an error when the request fails', async () => {
    server.use(http.get('*/users/me', () => HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })))
    const { result } = renderHook(() => useCurrentUser(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
