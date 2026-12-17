import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { postKeys } from '@/entities/post'
import { useDeletePost } from './useManagePost'

vi.mock('./managePost', () => ({
  deletePost: () => new Promise((_, reject) => setTimeout(() => reject(new Error('fail')), 50)),
  updatePostText: vi.fn(),
}))

describe('useDeletePost', () => {
  it('removes the post from the feed at once and brings it back when the server fails', async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
    const key = [...postKeys.feeds(), 'test']
    const page = (ids: string[]) => ({ pages: [{ content: ids.map((id) => ({ id })), page: 0, size: 10, totalElements: ids.length, totalPages: 1 }], pageParams: [0] })
    queryClient.setQueryData(key, page(['a', 'b']))
    const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    const ids = () => queryClient.getQueryData<ReturnType<typeof page>>(key)?.pages[0].content.map((p) => p.id)

    const { result } = renderHook(() => useDeletePost('a'), { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(ids()).toEqual(['b']))
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(ids()).toEqual(['a', 'b'])
  })
})
