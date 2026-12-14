import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { AxiosError } from 'axios'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/api/mocks/server'
import { postHandlers } from '../mocks'
import { postKeys, usePost } from './usePost'

const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('usePost', () => {
  it('loads the post by id', async () => {
    server.use(...postHandlers)
    const { result } = renderHook(() => usePost('p-one'), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    // Mapped from the backend shape: author, city name and the optional counters
    expect(result.current.data).toMatchObject({
      id: 'p-one',
      text: 'Sunrise above the clouds.',
      location: 'Altyn-Emel',
      author: { username: 'nomad_dan', rank: { level: 1 } },
      likesCount: 128,
    })
    expect(result.current.data?.images).toHaveLength(1)
  })

  it('reports 404 for an unknown id', async () => {
    server.use(...postHandlers)
    const { result } = renderHook(() => usePost('nope'), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect((result.current.error as AxiosError).response?.status).toBe(404)
  })

  it('does not fetch without an id', () => {
    const { result } = renderHook(() => usePost(undefined), { wrapper: createWrapper() })
    expect(result.current.fetchStatus).toBe('idle')
  })
})

describe('postKeys', () => {
  it('sorts filters in the feed key and exposes the tab', () => {
    const key = postKeys.feed('nearby', ['lakes', 'auto'])
    expect(key).toEqual(['post', 'feed', 'nearby', ['auto', 'lakes']])
    expect(postKeys.feedTab(key)).toBe('nearby')
  })

  it('returns undefined as the tab of a non-feed key', () => {
    expect(postKeys.feedTab(postKeys.detail('p-one'))).toBeUndefined()
  })
})
