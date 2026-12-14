import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { AxiosError } from 'axios'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { env } from '@/shared/config'
import { server } from '@/shared/api/mocks/server'
import { feedFixtures, postHandlers } from './mocks'
import type { FeedCategory, FeedTab } from '../model/types'
import { postKeys } from './usePost'
import { FEED_PAGE_SIZE, usePostsFeed } from './usePostsFeed'

const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

const ids = (data: { pages: { content: { id: string }[] }[] } | undefined) =>
  data?.pages.flatMap((page) => page.content.map((post) => post.id)) ?? []

describe('usePostsFeed', () => {
  it('loads the first page', async () => {
    server.use(...postHandlers)
    const { result } = renderHook(() => usePostsFeed({ tab: 'for-you', filters: [] }), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(ids(result.current.data)).toEqual(feedFixtures.slice(0, FEED_PAGE_SIZE).map((p) => p.id))
    expect(result.current.hasNextPage).toBe(true)
  })

  it('fetches the next page and stops at the last one', async () => {
    server.use(...postHandlers)
    const { result } = renderHook(() => usePostsFeed({ tab: 'for-you', filters: [] }), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(ids(result.current.data)).toHaveLength(FEED_PAGE_SIZE)

    await act(async () => {
      await result.current.fetchNextPage()
    })
    await waitFor(() => expect(ids(result.current.data)).toHaveLength(FEED_PAGE_SIZE * 2))
    await act(async () => {
      await result.current.fetchNextPage()
    })
    await waitFor(() => expect(ids(result.current.data)).toHaveLength(feedFixtures.length))

    expect(result.current.hasNextPage).toBe(false)
    expect(new Set(ids(result.current.data)).size).toBe(feedFixtures.length)
  })

  it('returns different data for another tab', async () => {
    server.use(...postHandlers)
    const { result, rerender } = renderHook(
      ({ tab }: { tab: FeedTab }) => usePostsFeed({ tab, filters: [] }),
      { wrapper: createWrapper(), initialProps: { tab: 'for-you' as FeedTab } },
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    const forYou = ids(result.current.data)

    rerender({ tab: 'friends' })
    await waitFor(() => expect(result.current.isFetching).toBe(false))
    expect(ids(result.current.data).length).toBeGreaterThan(0)
    expect(ids(result.current.data)).not.toEqual(forYou)
  })

  it('returns different data for other filters, regardless of their order', async () => {
    server.use(...postHandlers)
    const { result, rerender } = renderHook(
      ({ filters }: { filters: FeedCategory[] }) => usePostsFeed({ tab: 'for-you', filters }),
      { wrapper: createWrapper(), initialProps: { filters: [] as FeedCategory[] } },
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    const all = ids(result.current.data)

    rerender({ filters: ['lakes', 'mountains'] })
    await waitFor(() => expect(result.current.isFetching).toBe(false))
    const filtered = ids(result.current.data)
    expect(filtered.length).toBeGreaterThan(0)
    expect(filtered).not.toEqual(all)

    rerender({ filters: ['mountains', 'lakes'] })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(ids(result.current.data)).toEqual(filtered)
  })

  it('sends one request and uses one key for the same filters in another order', async () => {
    server.use(...postHandlers)
    let requests = 0
    const listener = ({ request }: { request: Request }) => {
      if (new URL(request.url).pathname === new URL(`${env.apiRootUrl}/post`, location.origin).pathname) requests++
    }
    server.events.on('request:start', listener)
    try {
      const { result, rerender } = renderHook(
        ({ filters }: { filters: FeedCategory[] }) => usePostsFeed({ tab: 'for-you', filters }),
        { wrapper: createWrapper(), initialProps: { filters: ['lakes', 'mountains'] as FeedCategory[] } },
      )
      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      rerender({ filters: ['mountains', 'lakes'] })
      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      expect(requests).toBe(1)
      expect(postKeys.feed('for-you', ['lakes', 'mountains'])).toEqual(postKeys.feed('for-you', ['mountains', 'lakes']))
    } finally {
      server.events.removeListener('request:start', listener)
    }
  })

  it('shows an empty feed when the filter matches nothing', async () => {
    server.use(...postHandlers)
    const { result } = renderHook(
      // Deliberately outside the FeedCategory union: simulates a category the server does not know
      () => usePostsFeed({ tab: 'for-you', filters: ['no-such-category' as FeedCategory] }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(ids(result.current.data)).toEqual([])
    expect(result.current.hasNextPage).toBe(false)
    expect(result.current.isError).toBe(false)
  })

  it('reports an error when the feed request fails', async () => {
    server.use(http.get(`${env.apiRootUrl}/post`, () => HttpResponse.json({ message: 'boom' }, { status: 500 })), ...postHandlers)
    const { result } = renderHook(() => usePostsFeed({ tab: 'for-you', filters: [] }), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect((result.current.error as AxiosError).response?.status).toBe(500)
    expect(result.current.data).toBeUndefined()
    expect(result.current.hasNextPage).toBe(false)
  })

  it('keeps the previous filter result as placeholder only when asked and within the same tab', async () => {
    server.use(...postHandlers)
    const { result, rerender } = renderHook(
      ({ tab, filters }: { tab: FeedTab; filters: FeedCategory[] }) =>
        usePostsFeed({ tab, filters, keepPreviousOnFilterChange: true }),
      { wrapper: createWrapper(), initialProps: { tab: 'for-you' as FeedTab, filters: [] as FeedCategory[] } },
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    const all = ids(result.current.data)

    rerender({ tab: 'for-you', filters: ['lakes'] })
    expect(result.current.isPlaceholderData).toBe(true)
    expect(ids(result.current.data)).toEqual(all)
    await waitFor(() => expect(result.current.isPlaceholderData).toBe(false))

    rerender({ tab: 'friends', filters: ['lakes'] })
    expect(result.current.isPlaceholderData).toBe(false)
    expect(result.current.data).toBeUndefined()
  })
})
