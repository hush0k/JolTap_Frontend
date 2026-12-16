import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { InfiniteData } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { postKeys } from '@/entities/post'
import type { PostDto } from '@/entities/post'
import { postFixtures } from '@/entities/post/mocks'
import type { PageResponse } from '@/shared/api'
import { server } from '@/shared/api/mocks/server'
import { env } from '@/shared/config'
import { managePostHandlers } from '../mocks'
import { useDeletePost, useEditPost } from './useManagePost'

type Feed = InfiniteData<PageResponse<PostDto>>

const setup = () => {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  const content = postFixtures.slice(0, 2)
  const page: PageResponse<PostDto> = { content, page: 0, size: 10, totalElements: 2, totalPages: 1 }
  client.setQueryData<Feed>(postKeys.feed('for-you', []), { pages: [page], pageParams: [0] })
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>
  const posts = () => client.getQueryData<Feed>(postKeys.feed('for-you', []))?.pages[0].content ?? []
  return { wrapper, posts, first: content[0] }
}

describe('manage post', () => {
  it('shows the new text in the feed after the edit is saved', async () => {
    server.use(...managePostHandlers)
    const { wrapper, posts, first } = setup()
    const { result } = renderHook(() => useEditPost(first.id), { wrapper })

    await act(() => result.current.mutateAsync('Edited text'))

    expect(posts()[0]).toMatchObject({ id: first.id, text: 'Edited text' })
  })

  it('keeps the old text when the server rejects the edit', async () => {
    server.use(http.patch(`${env.apiRootUrl}/post/:id`, () => HttpResponse.json({ message: 'no' }, { status: 403 })))
    const { wrapper, posts, first } = setup()
    const { result } = renderHook(() => useEditPost(first.id), { wrapper })

    act(() => result.current.mutate('Edited text'))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(posts()[0].text).toBe(first.text)
  })

  it('removes the deleted post from the feed', async () => {
    server.use(...managePostHandlers)
    const { wrapper, posts, first } = setup()
    const { result } = renderHook(() => useDeletePost(first.id), { wrapper })

    await act(() => result.current.mutateAsync())

    expect(posts().some((p) => p.id === first.id)).toBe(false)
    expect(posts()).toHaveLength(1)
  })
})
