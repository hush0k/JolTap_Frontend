import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { env } from '@/shared/config'
import { server } from '@/shared/api/mocks/server'
import { routeFixtures } from './fixtures'
import { routeHandlers, routeResponseFixtures } from './mocks'
import { routeKeys } from './routeKeys'
import { ROUTES_PAGE_SIZE, useRoutesFeed } from './useRoutesFeed'

const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('useRoutesFeed', () => {
  // Tests that override /routes still need the rank scale, cities and route parts
  beforeEach(() => {
    server.use(...routeHandlers)
  })

  it('paginates by 5 and stops at the last page', async () => {
    const { result } = renderHook(() => useRoutesFeed(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(ROUTES_PAGE_SIZE).toBe(5)
    expect(result.current.data?.pages[0].content).toHaveLength(5)
    expect(result.current.hasNextPage).toBe(true)

    await act(async () => {
      await result.current.fetchNextPage()
    })
    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2))

    const ids = result.current.data?.pages.flatMap((p) => p.content.map((r) => r.id))
    expect(ids).toEqual(routeFixtures.map((r) => r.id))
    expect(result.current.hasNextPage).toBe(false)
  })

  it('requests zero-based pages of the feed page size', async () => {
    const requests: string[] = []
    server.use(
      http.get(`${env.apiRootUrl}/routes`, ({ request }) => {
        requests.push(new URL(request.url).search)
        return HttpResponse.json({ content: [], page: 0, size: 5, totalElements: 0, totalPages: 0 })
      }),
    )
    const { result } = renderHook(() => useRoutesFeed(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(requests).toEqual(['?page=0&size=5&sort=createdAt,desc'])
  })

  it('has no next page when the list is empty', async () => {
    server.use(
      http.get(`${env.apiRootUrl}/routes`, () =>
        HttpResponse.json({ content: [], page: 0, size: 5, totalElements: 0, totalPages: 0 }),
      ),
    )
    const { result } = renderHook(() => useRoutesFeed(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.pages[0].content).toEqual([])
    expect(result.current.hasNextPage).toBe(false)
  })

  it('has no next page when exactly one full page is returned', async () => {
    const content = routeResponseFixtures.slice(0, 5)
    server.use(
      http.get(`${env.apiRootUrl}/routes`, () =>
        HttpResponse.json({ content, page: 0, size: 5, totalElements: 5, totalPages: 1 }),
      ),
    )
    const { result } = renderHook(() => useRoutesFeed(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.pages[0].content).toHaveLength(5)
    expect(result.current.hasNextPage).toBe(false)
  })

  it('reports an error when the first page fails', async () => {
    server.use(http.get(`${env.apiRootUrl}/routes`, () => HttpResponse.json({ message: 'boom' }, { status: 500 })))
    const { result } = renderHook(() => useRoutesFeed(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.data).toBeUndefined()
    expect(result.current.hasNextPage).toBe(false)
  })

  it('keeps the loaded pages when a later page fails', async () => {
    server.use(
      http.get(`${env.apiRootUrl}/routes`, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'))
        if (page >= 1) return HttpResponse.json({ message: 'boom' }, { status: 500 })
        return HttpResponse.json({
          content: routeResponseFixtures.slice(0, 5),
          page: 0,
          size: 5,
          totalElements: 8,
          totalPages: 2,
        })
      }),
    )
    const { result } = renderHook(() => useRoutesFeed(), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    await act(async () => {
      await result.current.fetchNextPage().catch(() => undefined)
    })
    await waitFor(() => expect(result.current.isFetchingNextPage).toBe(false))

    expect(result.current.isError).toBe(true)
    expect(result.current.data?.pages).toHaveLength(1)
    expect(result.current.data?.pages[0].content.map((r) => r.id)).toEqual(
      routeFixtures.slice(0, 5).map((r) => r.id),
    )
  })

  it('uses a stable feed query key', () => {
    expect(routeKeys.feed()).toEqual(['route', 'feed'])
    expect(routeKeys.all).toEqual(['route'])
  })
})
