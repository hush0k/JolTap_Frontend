import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { InfiniteData } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { routeKeys } from '@/entities/route'
import type { RouteSummaryDto } from '@/entities/route'
import { routeFixtures, routeRatingHandlers } from '@/entities/route/mocks'
import type { PageResponse } from '@/shared/api'
import { server } from '@/shared/api/mocks/server'
import { env } from '@/shared/config'
import { useRateRoute } from './useRateRoute'

const url = `${env.apiRootUrl}/routes/:id/rating`
// 4.6 average over 86 votes, the viewer has not rated it
const route: RouteSummaryDto = { ...(routeFixtures.find((r) => r.id === 'r-full') as RouteSummaryDto), myRating: null }

const setup = () => {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  const page: PageResponse<RouteSummaryDto> = { content: [route], page: 0, size: 5, totalElements: 1, totalPages: 1 }
  client.setQueryData<InfiniteData<PageResponse<RouteSummaryDto>>>(routeKeys.feed(), { pages: [page], pageParams: [0] })
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>
  const cached = () => client.getQueryData<InfiniteData<PageResponse<RouteSummaryDto>>>(routeKeys.feed())?.pages[0].content[0]
  return { wrapper, cached }
}

describe('useRateRoute', () => {
  it('shows the new rating and average at once, then keeps the server answer', async () => {
    server.use(...routeRatingHandlers)
    const { wrapper, cached } = setup()
    const { result } = renderHook(() => useRateRoute(route.id), { wrapper })

    act(() => result.current.mutate(5))
    expect(cached()).toMatchObject({ myRating: 5, rating: { count: 87 } })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(cached()?.myRating).toBe(5)
  })

  it('removes the rating with null', async () => {
    server.use(...routeRatingHandlers)
    const { wrapper, cached } = setup()
    const { result } = renderHook(() => useRateRoute(route.id), { wrapper })

    act(() => result.current.mutate(4))
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    act(() => result.current.mutate(null))
    await waitFor(() => expect(cached()).toMatchObject({ myRating: null, rating: { count: 86 } }))
  })

  it('rolls back when the server fails', async () => {
    // The failing handler goes first: the first matching handler wins
    server.use(
      http.put(url, async () => {
        await delay(100)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }),
    )
    const { wrapper, cached } = setup()
    const { result } = renderHook(() => useRateRoute(route.id), { wrapper })

    act(() => result.current.mutate(2))
    expect(cached()?.myRating).toBe(2)
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(cached()).toMatchObject({ myRating: null, rating: route.rating })
  })
})
