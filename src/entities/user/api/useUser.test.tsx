import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { AxiosError } from 'axios'
import { http } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { server } from '@/shared/api/mocks/server'
import { ranklessUserFixture, userFixtures, userHandlers } from '@/entities/user/mocks'
import { useUser } from './useUser'

// Retries off: a 404 should fail immediately instead of waiting out the default backoff.
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('useUser', () => {
  it('loads the user by id', async () => {
    server.use(...userHandlers)
    const { result } = renderHook(() => useUser('u1'), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual(userFixtures[0])
  })

  it('resolves a user without a rank to ranklessUserFixture with rank null', async () => {
    server.use(...userHandlers)
    const { result } = renderHook(() => useUser('u4'), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual(ranklessUserFixture)
    expect(result.current.data?.rank).toBeNull()
  })

  it('reports an error with status 404 for an unknown id', async () => {
    server.use(...userHandlers)
    const { result } = renderHook(() => useUser('does-not-exist'), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.data).toBeUndefined()
    expect((result.current.error as AxiosError).response?.status).toBe(404)
  })

  it('does not request anything for an empty id', async () => {
    const requested = vi.fn()
    server.use(
      http.get('*/users/:id', ({ params }) => {
        requested(params.id)
        return undefined
      }),
      ...userHandlers,
    )

    const { result } = renderHook(() => useUser(''), { wrapper: createWrapper() })

    expect(result.current.fetchStatus).toBe('idle')
    expect(result.current.isPending).toBe(true)
    // Give a stray request a chance to start before asserting none happened.
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(requested).not.toHaveBeenCalled()
  })

  it('does not request anything when the id is undefined', async () => {
    const requested = vi.fn()
    server.use(
      http.get('*/users/:id', ({ params }) => {
        requested(params.id)
        return undefined
      }),
      ...userHandlers,
    )

    const { result } = renderHook(() => useUser(undefined), { wrapper: createWrapper() })

    expect(result.current.fetchStatus).toBe('idle')
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(requested).not.toHaveBeenCalled()
  })
})
