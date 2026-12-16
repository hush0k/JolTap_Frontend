import { QueryClient, QueryClientProvider, type InfiniteData } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { postKeys } from '@/entities/post'
import type { PostDto } from '@/entities/post'
import { postFixtures } from '@/entities/post/mocks'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import { server } from '@/shared/api/mocks/server'
import { savePostHandlers } from './mocks'
import { useSavePost } from './useSavePost'

const post = (id: string): PostDto => {
  const found = postFixtures.find((p) => p.id === id)
  if (!found) throw new Error(`no fixture ${id}`)
  return found
}

const page = (content: PostDto[], pageNo: number, totalPages: number): PageResponse<PostDto> => ({
  content,
  page: pageNo,
  size: 10,
  totalElements: content.length,
  totalPages,
})

const feed = (pages: PageResponse<PostDto>[]): InfiniteData<PageResponse<PostDto>, number> => ({
  pages,
  pageParams: pages.map((_, i) => i),
})

const FOR_YOU = postKeys.feed('for-you', [])
const FRIENDS = postKeys.feed('friends', ['mountains'])
const DETAIL = postKeys.detail('p-none')

const createClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity }, mutations: { retry: false } } })

const wrapperFor = (client: QueryClient) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }

const feedPosts = (client: QueryClient, key = FOR_YOU) =>
  (client.getQueryData<InfiniteData<PageResponse<PostDto>, number>>(key)?.pages ?? []).flatMap((p) => p.content)

const delayedSave = (status: number, ms = 150) =>
  http.put(`${env.apiRootUrl}/post/:id/save`, async () => {
    await delay(ms)
    return status === 204 ? new HttpResponse(null, { status: 204 }) : HttpResponse.json({ message: 'fail' }, { status })
  })

describe('useSavePost', () => {
  it('optimistically updates the post on page 2 of every cached feed and in the detail before the server answers', async () => {
    server.use(delayedSave(204, 200))
    const client = createClient()
    client.setQueryData(FOR_YOU, feed([page([post('p-one')], 0, 2), page([post('p-none')], 1, 2)]))
    client.setQueryData(FRIENDS, feed([page([post('p-none')], 0, 1)]))
    client.setQueryData(DETAIL, post('p-none'))

    const { result } = renderHook(() => useSavePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ save: true }))

    await waitFor(() => expect(feedPosts(client, FRIENDS)[0].savedByMe).toBe(true))
    expect(result.current.isPending).toBe(true)
    expect(feedPosts(client)[1]).toMatchObject({ id: 'p-none', savedByMe: true })
    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ savedByMe: true })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it('rolls back the feed and the detail when the request fails', async () => {
    server.use(delayedSave(500))
    const client = createClient()
    client.setQueryData(FOR_YOU, feed([page([post('p-one')], 0, 1), page([post('p-none')], 1, 2)]))
    client.setQueryData(DETAIL, post('p-none'))

    const { result } = renderHook(() => useSavePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ save: true }))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(feedPosts(client)[1]).toMatchObject({ savedByMe: false })
    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ savedByMe: false })
  })

  it('removes the post from saved with DELETE and toggles the state back', async () => {
    const methods: string[] = []
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/save`, () => {
        methods.push('POST')
        return new HttpResponse(null, { status: 204 })
      }),
      http.delete(`${env.apiRootUrl}/post/:id/save`, () => {
        methods.push('DELETE')
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const client = createClient()
    client.setQueryData(postKeys.detail('p-two'), post('p-two'))

    const { result } = renderHook(() => useSavePost('p-two'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ save: false }))

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(methods).toEqual(['DELETE'])
    expect(client.getQueryData<PostDto>(postKeys.detail('p-two'))).toMatchObject({ savedByMe: false })
  })

  it('sends the request and creates no cache entries when nothing is cached', async () => {
    server.use(...savePostHandlers)
    const client = createClient()

    const { result } = renderHook(() => useSavePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ save: true }))

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(client.getQueryCache().getAll()).toHaveLength(0)
  })

  // BUG (reproduction): same as in like-post. onError restores a whole-cache snapshot taken at the start
  // of this mutation, which reverts a save of another post that succeeded in the meantime.
  it('keeps the saves of other posts when an earlier save fails', async () => {
    server.use(
      // Fast success for p-one must be matched before the generic failing handler
      http.put(`${env.apiRootUrl}/post/p-one/save`, () => new HttpResponse(null, { status: 204 })),
      delayedSave(500, 150),
    )
    const client = createClient()
    client.setQueryData(postKeys.detail('p-none'), post('p-none'))
    client.setQueryData(postKeys.detail('p-one'), { ...post('p-one'), savedByMe: false })

    const { result } = renderHook(() => ({ none: useSavePost('p-none'), one: useSavePost('p-one') }), { wrapper: wrapperFor(client) })
    act(() => result.current.none.mutate({ save: true }))
    await waitFor(() => expect(client.getQueryData<PostDto>(postKeys.detail('p-none'))?.savedByMe).toBe(true))

    act(() => result.current.one.mutate({ save: true }))
    await waitFor(() => expect(client.getQueryData<PostDto>(postKeys.detail('p-one'))?.savedByMe).toBe(true))

    await waitFor(() => expect(client.getQueryData<PostDto>(postKeys.detail('p-none'))?.savedByMe).toBe(false))
    expect(client.getQueryData<PostDto>(postKeys.detail('p-one'))).toMatchObject({ savedByMe: true })
  })

  // BUG (reproduction): a failed earlier click must not overwrite the state set by a newer click
  it('ends in the state of the last click when the first of three requests fails', async () => {
    server.use(
      // Only the first POST fails, the later one succeeds
      http.put(
        `${env.apiRootUrl}/post/:id/save`,
        async () => {
          await delay(100)
          return HttpResponse.json({ message: 'fail' }, { status: 500 })
        },
        { once: true },
      ),
      ...savePostHandlers,
    )
    const client = createClient()
    client.setQueryData(DETAIL, post('p-none'))

    const { result } = renderHook(() => useSavePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ save: true }))
    act(() => result.current.mutate({ save: false }))
    act(() => result.current.mutate({ save: true }))
    await waitFor(() => expect(client.isMutating()).toBe(0))

    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ savedByMe: true })
  })

  // BUG (reproduction): without a per-post scope the DELETE can overtake the slower POST
  it('sends requests for one post in click order', async () => {
    const methods: string[] = []
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/save`, async () => {
        await delay(100)
        methods.push('POST')
        return new HttpResponse(null, { status: 204 })
      }),
      http.delete(`${env.apiRootUrl}/post/:id/save`, () => {
        methods.push('DELETE')
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const client = createClient()
    client.setQueryData(DETAIL, post('p-none'))

    const { result } = renderHook(() => useSavePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ save: true }))
    act(() => result.current.mutate({ save: false }))
    await waitFor(() => expect(client.isMutating()).toBe(0))

    expect(methods).toEqual(['POST', 'DELETE'])
  })

  it('creates no cache entries when a save fails with nothing cached', async () => {
    server.use(http.put(`${env.apiRootUrl}/post/:id/save`, () => HttpResponse.json({ message: 'fail' }, { status: 500 })))
    const client = createClient()

    const { result } = renderHook(() => useSavePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ save: true }))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(client.getQueryCache().getAll()).toHaveLength(0)
  })

  it('rolls back only the target post on page 2 when the save fails', async () => {
    server.use(delayedSave(500))
    const client = createClient()
    client.setQueryData(FOR_YOU, feed([page([post('p-one')], 0, 2), page([post('p-none')], 1, 2)]))

    const { result } = renderHook(() => useSavePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ save: true }))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(feedPosts(client)[0]).toMatchObject({ id: 'p-one', savedByMe: post('p-one').savedByMe })
    expect(feedPosts(client)[1]).toMatchObject({ id: 'p-none', savedByMe: false })
  })

  // BUG (reproduction): same as in like-post. The failed save is not rolled back while the unsave is queued,
  // and the unsave's rollback restores the optimistic "saved" state of the failed save.
  it('restores the server state when an earlier save and a later unsave both fail', async () => {
    server.use(
      http.put(
        `${env.apiRootUrl}/post/:id/save`,
        async () => {
          await delay(100)
          return HttpResponse.json({ message: 'fail' }, { status: 500 })
        },
        { once: true },
      ),
      http.delete(`${env.apiRootUrl}/post/:id/save`, async () => {
        await delay(100)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }),
    )
    const client = createClient()
    client.setQueryData(DETAIL, post('p-none'))

    const { result } = renderHook(() => useSavePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ save: true }))
    act(() => result.current.mutate({ save: false }))
    await waitFor(() => expect(client.isMutating()).toBe(0))

    // The server never stored a save, so the post must show the original state
    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ savedByMe: post('p-none').savedByMe })
  })
})
