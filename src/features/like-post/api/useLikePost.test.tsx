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
import { likePostHandlers } from './mocks'
import { useLikePost } from './useLikePost'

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
const NEARBY = postKeys.feed('nearby', [])
const DETAIL = postKeys.detail('p-none')

const createClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity }, mutations: { retry: false } } })

const wrapperFor = (client: QueryClient) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }

// Two pages: the liked post sits on page 1, the target post (p-none, 3 likes) on page 2
const seedFeed = (client: QueryClient, key = FOR_YOU) => {
  client.setQueryData(key, feed([page([post('p-one')], 0, 2), page([post('p-none')], 1, 2)]))
}

const feedPosts = (client: QueryClient, key = FOR_YOU) =>
  (client.getQueryData<InfiniteData<PageResponse<PostDto>, number>>(key)?.pages ?? []).flatMap((p) => p.content)

const delayedLike = (status: number, ms = 150) =>
  http.put(`${env.apiRootUrl}/post/:id/like`, async () => {
    await delay(ms)
    return status === 204 ? new HttpResponse(null, { status: 204 }) : HttpResponse.json({ message: 'fail' }, { status })
  })

describe('useLikePost', () => {
  it('optimistically updates the post on page 2 of every cached feed and in the detail before the server answers', async () => {
    server.use(delayedLike(204, 200))
    const client = createClient()
    seedFeed(client)
    seedFeed(client, NEARBY)
    client.setQueryData(DETAIL, post('p-none'))
    const untouchedPage1Post = feedPosts(client)[0]

    const { result } = renderHook(() => useLikePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ like: true }))

    await waitFor(() => expect(feedPosts(client, NEARBY)[1].likedByMe).toBe(true))
    // Still pending on the server, yet the cache already shows the new state
    expect(result.current.isPending).toBe(true)
    expect(feedPosts(client)[1]).toMatchObject({ id: 'p-none', likedByMe: true, likesCount: 4 })
    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ likedByMe: true, likesCount: 4 })
    // Posts that were not touched keep their identity
    expect(feedPosts(client)[0]).toBe(untouchedPage1Post)
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it('rolls back the feed and the detail when the request fails', async () => {
    server.use(delayedLike(500))
    const client = createClient()
    seedFeed(client)
    client.setQueryData(DETAIL, post('p-none'))

    const { result } = renderHook(() => useLikePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ like: true }))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(feedPosts(client)[1]).toMatchObject({ likedByMe: false, likesCount: 3 })
    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ likedByMe: false, likesCount: 3 })
  })

  it('removes the like with DELETE and toggles the state back', async () => {
    const methods: string[] = []
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/like`, () => {
        methods.push('POST')
        return new HttpResponse(null, { status: 204 })
      }),
      http.delete(`${env.apiRootUrl}/post/:id/like`, () => {
        methods.push('DELETE')
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const client = createClient()
    client.setQueryData(DETAIL, post('p-one'))

    const { result } = renderHook(() => useLikePost('p-one'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ like: false }))

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(methods).toEqual(['DELETE'])
    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ likedByMe: false, likesCount: 127 })
  })

  it('never lets the counter drop below zero', async () => {
    server.use(...likePostHandlers)
    const client = createClient()
    // Inconsistent cache: marked as liked but with no likes counted
    client.setQueryData(DETAIL, { ...post('p-none'), likedByMe: true, likesCount: 0 })

    const { result } = renderHook(() => useLikePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ like: false }))

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ likedByMe: false, likesCount: 0 })
  })

  it('sends the request and creates no cache entries when nothing is cached', async () => {
    const requests: string[] = []
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/like`, ({ params }) => {
        requests.push(String(params.id))
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const client = createClient()

    const { result } = renderHook(() => useLikePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ like: true }))

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(requests).toEqual(['p-none'])
    expect(client.getQueryCache().getAll()).toHaveLength(0)
  })

  // BUG (reproduction): onError restores a snapshot of the whole post cache taken at this mutation's start.
  // If another post was liked successfully in the meantime, its change is reverted too.
  it('keeps the likes of other posts when an earlier like fails', async () => {
    server.use(
      // Handlers are matched in order: the fast success for p-one must come before the generic failing one
      http.put(`${env.apiRootUrl}/post/p-one/like`, () => new HttpResponse(null, { status: 204 })),
      delayedLike(500, 150),
    )
    const client = createClient()
    client.setQueryData(postKeys.detail('p-none'), post('p-none'))
    client.setQueryData(postKeys.detail('p-one'), { ...post('p-one'), likedByMe: false, likesCount: 128 })

    const { result } = renderHook(() => ({ none: useLikePost('p-none'), one: useLikePost('p-one') }), { wrapper: wrapperFor(client) })
    act(() => result.current.none.mutate({ like: true }))
    await waitFor(() => expect(client.getQueryData<PostDto>(postKeys.detail('p-none'))?.likedByMe).toBe(true))

    act(() => result.current.one.mutate({ like: true }))
    await waitFor(() => expect(client.getQueryData<PostDto>(postKeys.detail('p-one'))?.likedByMe).toBe(true))

    await waitFor(() => expect(client.getQueryData<PostDto>(postKeys.detail('p-none'))?.likedByMe).toBe(false))
    expect(client.getQueryData<PostDto>(postKeys.detail('p-one'))).toMatchObject({ likedByMe: true, likesCount: 129 })
  })

  // Assumption check: onMutate of a second click runs at once, only mutationFn waits in the scope queue
  it('applies a second click optimistically while the first request is still in flight', async () => {
    server.use(delayedLike(204, 200), likePostHandlers[1])
    const client = createClient()
    client.setQueryData(DETAIL, post('p-none'))

    const { result } = renderHook(() => useLikePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ like: true }))
    await waitFor(() => expect(client.getQueryData<PostDto>(DETAIL)?.likedByMe).toBe(true))
    act(() => result.current.mutate({ like: false }))

    await waitFor(() => expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ likedByMe: false, likesCount: 3 }))
    expect(client.isMutating({ mutationKey: ['post', 'like', 'p-none'] })).toBe(2)
    await waitFor(() => expect(client.isMutating()).toBe(0))
  })

  // BUG (reproduction): a failed earlier click must not overwrite the state set by a newer click
  it('ends in the state of the last click when the first of three requests fails', async () => {
    server.use(
      // Only the first POST fails, the later one succeeds
      http.put(`${env.apiRootUrl}/post/:id/like`, async () => {
        await delay(100)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }, { once: true }),
      ...likePostHandlers,
    )
    const client = createClient()
    client.setQueryData(DETAIL, post('p-none'))

    const { result } = renderHook(() => useLikePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ like: true }))
    act(() => result.current.mutate({ like: false }))
    act(() => result.current.mutate({ like: true }))
    await waitFor(() => expect(client.isMutating()).toBe(0))

    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ likedByMe: true, likesCount: 4 })
  })

  // BUG (reproduction): without a per-post scope the DELETE can overtake the slower POST
  it('sends requests for one post in click order', async () => {
    const methods: string[] = []
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/like`, async () => {
        await delay(100)
        methods.push('POST')
        return new HttpResponse(null, { status: 204 })
      }),
      http.delete(`${env.apiRootUrl}/post/:id/like`, () => {
        methods.push('DELETE')
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const client = createClient()
    client.setQueryData(DETAIL, post('p-none'))

    const { result } = renderHook(() => useLikePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ like: true }))
    act(() => result.current.mutate({ like: false }))
    await waitFor(() => expect(client.isMutating()).toBe(0))

    expect(methods).toEqual(['POST', 'DELETE'])
  })

  it('keeps the count at zero through a rapid like and unlike of a post with no likes', async () => {
    server.use(...likePostHandlers)
    const client = createClient()
    client.setQueryData(DETAIL, { ...post('p-none'), likedByMe: false, likesCount: 0 })

    const { result } = renderHook(() => useLikePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ like: true }))
    act(() => result.current.mutate({ like: false }))

    await waitFor(() => expect(client.isMutating()).toBe(0))
    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ likedByMe: false, likesCount: 0 })
  })

  it('does not hold a like of one post behind a slow like of another post', async () => {
    const finished: string[] = []
    server.use(
      http.put(`${env.apiRootUrl}/post/p-none/like`, async () => {
        await delay(300)
        finished.push('p-none')
        return new HttpResponse(null, { status: 204 })
      }),
      http.put(`${env.apiRootUrl}/post/p-one/like`, () => {
        finished.push('p-one')
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const client = createClient()
    client.setQueryData(postKeys.detail('p-none'), post('p-none'))
    client.setQueryData(postKeys.detail('p-one'), { ...post('p-one'), likedByMe: false, likesCount: 128 })

    const { result } = renderHook(() => ({ none: useLikePost('p-none'), one: useLikePost('p-one') }), { wrapper: wrapperFor(client) })
    act(() => result.current.none.mutate({ like: true }))
    act(() => result.current.one.mutate({ like: true }))

    await waitFor(() => expect(client.isMutating()).toBe(0))
    expect(finished).toEqual(['p-one', 'p-none'])
  })

  // BUG (reproduction): the failed like is not rolled back because the unlike is queued behind it.
  // The unlike then fails too, and its rollback restores the optimistic "liked" state of the failed like.
  it('restores the server state when an earlier like and a later unlike both fail', async () => {
    server.use(
      http.put(
        `${env.apiRootUrl}/post/:id/like`,
        async () => {
          await delay(100)
          return HttpResponse.json({ message: 'fail' }, { status: 500 })
        },
        { once: true },
      ),
      http.delete(`${env.apiRootUrl}/post/:id/like`, async () => {
        await delay(100)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }),
    )
    const client = createClient()
    client.setQueryData(DETAIL, post('p-none'))

    const { result } = renderHook(() => useLikePost('p-none'), { wrapper: wrapperFor(client) })
    act(() => result.current.mutate({ like: true }))
    act(() => result.current.mutate({ like: false }))
    await waitFor(() => expect(client.isMutating()).toBe(0))

    // The server never stored a like, so the post must show the original state
    expect(client.getQueryData<PostDto>(DETAIL)).toMatchObject({ likedByMe: false, likesCount: 3 })
  })
})
