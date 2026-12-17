import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/api/mocks/server'
import { rankHandlers } from '@/shared/api/mocks/rankMocks'
import { env } from '@/shared/config'
import type { CommentTarget } from '../model/types'
import { commentsHandlers } from './mocks'
import { useComments, useCreateComment, useDeleteComment, useEditComment, useLikeComment } from './useComments'

const target: CommentTarget = { kind: 'post', id: 'p-1' }
const like = `${env.apiRootUrl}/comment/:id/like`

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}>
    {children}
  </QueryClientProvider>
)

// The comments list and a like mutation share one cache
function renderBoth(commentId: string) {
  return renderHook(
    () => ({ list: useComments(target, 'recent', true), like: useLikeComment(commentId) }),
    { wrapper },
  )
}

const likesOf = (result: { current: { list: ReturnType<typeof useComments> } }, id: string) =>
  result.current.list.data?.comments.find((c) => c.id === id)

describe('comments', () => {
  it('likes a comment at once and rolls back when the server fails', async () => {
    // The first matching handler wins, so the failing one goes before the defaults
    server.use(
      http.put(like, async () => {
        await delay(300)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }),
      ...rankHandlers,
      ...commentsHandlers,
    )
    const { result } = renderBoth('c-3')
    await waitFor(() => expect(likesOf(result, 'c-3')).toBeDefined())
    const before = likesOf(result, 'c-3')?.likesCount ?? 0

    act(() => result.current.like.mutate({ like: true }))
    await waitFor(() => expect(likesOf(result, 'c-3')).toMatchObject({ likedByMe: true, likesCount: before + 1 }))
    expect(result.current.like.isError).toBe(false)

    await waitFor(() => expect(result.current.like.isError).toBe(true))
    expect(likesOf(result, 'c-3')).toMatchObject({ likedByMe: false, likesCount: before })
  })

  it('shows a new comment in the list after sending it', async () => {
    server.use(...rankHandlers, ...commentsHandlers)
    const { result } = renderHook(
      () => ({ list: useComments(target, 'recent', true), create: useCreateComment(target) }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.list.data).toBeDefined())

    await act(() => result.current.create.mutateAsync({ text: 'Brand new comment' }))

    await waitFor(() =>
      expect(result.current.list.data?.comments.some((c) => c.text === 'Brand new comment')).toBe(true),
    )
  })

  it('shows a new comment at once and removes it when the server fails', async () => {
    server.use(
      http.post(`${env.apiRootUrl}/post/:id/comments`, async () => {
        await delay(300)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }),
      ...rankHandlers,
      ...commentsHandlers,
    )
    const { result } = renderHook(
      () => ({ list: useComments(target, 'recent', true), create: useCreateComment(target) }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.list.data).toBeDefined())
    const has = () => result.current.list.data?.comments.some((c) => c.text === 'Typed now')

    act(() => result.current.create.mutate({ text: 'Typed now' }))
    await waitFor(() => expect(has()).toBe(true))
    await waitFor(() => expect(result.current.create.isError).toBe(true))
    await waitFor(() => expect(has()).toBe(false))
  })

  it('shows the edited text and drops a deleted comment from the list', async () => {
    server.use(...rankHandlers, ...commentsHandlers)
    const { result } = renderHook(
      () => ({
        list: useComments(target, 'recent', true),
        edit: useEditComment('c-3'),
        remove: useDeleteComment(target, 'c-1'),
      }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.list.data).toBeDefined())

    await act(() => result.current.edit.mutateAsync('Edited text'))
    await waitFor(() => expect(likesOf(result, 'c-3')?.text).toBe('Edited text'))

    await act(() => result.current.remove.mutateAsync())
    await waitFor(() => expect(likesOf(result, 'c-1')).toBeUndefined())
  })
})
