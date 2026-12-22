import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { routeKeys } from '@/entities/route'
import { useDeleteRoute } from './useManageRoute'

vi.mock('./manageRoute', () => ({
  deleteRoute: () => new Promise((_, reject) => setTimeout(() => reject(new Error('fail')), 50)),
  updateRouteStory: vi.fn(),
}))

describe('useDeleteRoute', () => {
  it('removes the route from the feed at once and brings it back when the server fails', async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
    const key = [...routeKeys.feed(), 'test']
    const page = (ids: string[]) => ({ pages: [{ content: ids.map((id) => ({ id })), page: 0, size: 10, totalElements: ids.length, totalPages: 1 }], pageParams: [0] })
    queryClient.setQueryData(key, page(['a', 'b']))
    const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    const ids = () => queryClient.getQueryData<ReturnType<typeof page>>(key)?.pages[0].content.map((r) => r.id)

    const { result } = renderHook(() => useDeleteRoute('a'), { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(ids()).toEqual(['b']))
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(ids()).toEqual(['a', 'b'])
  })
})
