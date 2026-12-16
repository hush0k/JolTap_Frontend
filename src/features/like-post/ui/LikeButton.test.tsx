import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { postKeys, usePost, usePostsFeed } from '@/entities/post'
import type { PostDto } from '@/entities/post'
import { postFixtures } from '@/entities/post/mocks'
import { env } from '@/shared/config'
import { server } from '@/shared/api/mocks/server'
import { renderWithI18n } from '@/shared/lib/testing'
import { likePostLocales } from '../locales'
import { likePostHandlers } from '../api/mocks'
import { LikeButton } from './LikeButton'

const POST_ID = 'p-none'

const fixture = (id: string): PostDto => {
  const found = postFixtures.find((p) => p.id === id)
  if (!found) throw new Error(`no fixture ${id}`)
  return found
}

function Harness() {
  const { data } = usePost(POST_ID)
  if (!data) return null
  return <LikeButton postId={data.id} liked={data.likedByMe} likesCount={data.likesCount} />
}

const setup = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
  queryClient.setQueryData(postKeys.detail(POST_ID), fixture(POST_ID))
  renderWithI18n(
    <QueryClientProvider client={queryClient}>
      <Harness />
    </QueryClientProvider>,
    { likePost: likePostLocales.en },
  )
}

describe('LikeButton', () => {
  it('toggles the state and the counter immediately on click', async () => {
    server.use(...likePostHandlers)
    setup()
    const button = screen.getByRole('button', { name: 'Like, 3 likes' })
    expect(button).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(button)
    expect(screen.getByRole('button', { name: 'Unlike, 4 likes' })).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Unlike, 4 likes' }))
    expect(screen.getByRole('button', { name: 'Like, 3 likes' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('rolls back when the request fails', async () => {
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/like`, async () => {
        await delay(100)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }),
    )
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Like, 3 likes' }))
    expect(screen.getByRole('button', { name: 'Unlike, 4 likes' })).toBeInTheDocument()

    await waitFor(() => expect(screen.getByRole('button', { name: 'Like, 3 likes' })).toHaveAttribute('aria-pressed', 'false'))
  })

  it('returns to the pre-click state after a fast double click and never shows a negative count', async () => {
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/like`, async () => {
        await delay(100)
        return new HttpResponse(null, { status: 204 })
      }),
      http.delete(`${env.apiRootUrl}/post/:id/like`, () => new HttpResponse(null, { status: 204 })),
    )
    setup()
    await userEvent.click(await screen.findByRole('button', { name: 'Like, 3 likes' }))
    await userEvent.click(screen.getByRole('button', { name: 'Unlike, 4 likes' }))

    expect(screen.getByRole('button', { name: 'Like, 3 likes' })).toHaveAttribute('aria-pressed', 'false')
    // Stays in the pre-click state once both requests have been answered
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(screen.getByRole('button', { name: 'Like, 3 likes' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('ends in the state of the second click when the first like fails and the unlike succeeds', async () => {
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
        return new HttpResponse(null, { status: 204 })
      }),
    )
    setup()
    await userEvent.click(await screen.findByRole('button', { name: 'Like, 3 likes' }))
    await userEvent.click(screen.getByRole('button', { name: 'Unlike, 4 likes' }))

    await waitFor(() => expect(screen.getByRole('button', { name: 'Like, 3 likes' })).toHaveAttribute('aria-pressed', 'false'))
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(screen.getByRole('button', { name: 'Like, 3 likes' })).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('LikeButton in the feed', () => {
  // Feed page 2 holds the target post; the feed is read through the same hook the feed screen will use
  function FeedHarness() {
    const { data } = usePostsFeed({ tab: 'for-you', filters: [] })
    return (
      <>
        {data?.pages.flatMap((p) => p.content).map((p) => (
          <LikeButton key={p.id} postId={p.id} liked={p.likedByMe} likesCount={p.likesCount} />
        ))}
      </>
    )
  }

  it('toggles a post on the second feed page and keeps the other post unchanged', async () => {
    server.use(...likePostHandlers)
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
    const page = (content: PostDto[], pageNo: number) => ({ content, page: pageNo, size: 10, totalElements: 2, totalPages: 2 })
    queryClient.setQueryData(postKeys.feed('for-you', []), {
      pages: [page([fixture('p-one')], 0), page([fixture('p-none')], 1)],
      pageParams: [0, 1],
    })
    renderWithI18n(
      <QueryClientProvider client={queryClient}>
        <FeedHarness />
      </QueryClientProvider>,
      { likePost: likePostLocales.en },
    )

    expect(screen.getByRole('button', { name: 'Unlike, 128 likes' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Like, 3 likes' }))

    expect(screen.getByRole('button', { name: 'Unlike, 4 likes' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Unlike, 128 likes' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('rolls back only the target post on page 2 when its like fails', async () => {
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/like`, async () => {
        await delay(100)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }),
    )
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
    const page = (content: PostDto[], pageNo: number) => ({ content, page: pageNo, size: 10, totalElements: 2, totalPages: 2 })
    queryClient.setQueryData(postKeys.feed('for-you', []), {
      pages: [page([fixture('p-one')], 0), page([fixture('p-none')], 1)],
      pageParams: [0, 1],
    })
    renderWithI18n(
      <QueryClientProvider client={queryClient}>
        <FeedHarness />
      </QueryClientProvider>,
      { likePost: likePostLocales.en },
    )

    await userEvent.click(screen.getByRole('button', { name: 'Like, 3 likes' }))
    expect(screen.getByRole('button', { name: 'Unlike, 4 likes' })).toBeInTheDocument()

    await waitFor(() => expect(screen.getByRole('button', { name: 'Like, 3 likes' })).toHaveAttribute('aria-pressed', 'false'))
    expect(screen.getByRole('button', { name: 'Unlike, 128 likes' })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('LikeButton labels', () => {
  const renderButton = (likesCount: number) =>
    renderWithI18n(
      <QueryClientProvider client={new QueryClient()}>
        <LikeButton postId="p-x" liked={false} likesCount={likesCount} />
      </QueryClientProvider>,
      { likePost: likePostLocales.en },
    )

  it('uses the singular form for exactly one like', () => {
    renderButton(1)
    expect(screen.getByRole('button', { name: 'Like, 1 like' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('uses the plural form for zero likes', () => {
    renderButton(0)
    expect(screen.getByRole('button', { name: 'Like, 0 likes' })).toBeInTheDocument()
  })
})
