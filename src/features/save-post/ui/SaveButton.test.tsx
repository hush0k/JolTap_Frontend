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
import { savePostLocales } from '../locales'
import { savePostHandlers } from '../api/mocks'
import { SaveButton } from './SaveButton'

const POST_ID = 'p-none'

const fixture = (id: string): PostDto => {
  const found = postFixtures.find((p) => p.id === id)
  if (!found) throw new Error(`no fixture ${id}`)
  return found
}

function Harness() {
  const { data } = usePost(POST_ID)
  if (!data) return null
  return <SaveButton postId={data.id} saved={data.savedByMe} />
}

const setup = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
  queryClient.setQueryData(postKeys.detail(POST_ID), fixture(POST_ID))
  renderWithI18n(
    <QueryClientProvider client={queryClient}>
      <Harness />
    </QueryClientProvider>,
    { savePost: savePostLocales.en },
  )
}

describe('SaveButton', () => {
  it('toggles the state immediately on click', async () => {
    server.use(...savePostHandlers)
    setup()
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('button', { name: 'Remove from saved' })).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Remove from saved' }))
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('rolls back when the request fails', async () => {
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/save`, async () => {
        await delay(100)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }),
    )
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('button', { name: 'Remove from saved' })).toBeInTheDocument()

    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false'))
  })

  it('returns to the pre-click state after a fast double click', async () => {
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/save`, async () => {
        await delay(100)
        return new HttpResponse(null, { status: 204 })
      }),
      http.delete(`${env.apiRootUrl}/post/:id/save`, () => new HttpResponse(null, { status: 204 })),
    )
    setup()
    await userEvent.click(await screen.findByRole('button', { name: 'Save' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove from saved' }))

    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')
    // Stays in the pre-click state once both requests have been answered
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('ends in the state of the second click when the first save fails and the unsave succeeds', async () => {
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
        return new HttpResponse(null, { status: 204 })
      }),
    )
    setup()
    await userEvent.click(await screen.findByRole('button', { name: 'Save' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove from saved' }))

    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false'))
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('SaveButton in the feed', () => {
  // Feed page 2 holds the target post; the feed is read through the same hook the feed screen will use
  function FeedHarness() {
    const { data } = usePostsFeed({ tab: 'for-you', filters: [] })
    return (
      <>
        {data?.pages.flatMap((p) => p.content).map((p) => (
          <SaveButton key={p.id} postId={p.id} saved={p.savedByMe} />
        ))}
      </>
    )
  }

  it('toggles a post on the second feed page and keeps the other post unchanged', async () => {
    server.use(...savePostHandlers)
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
    const page = (content: PostDto[], pageNo: number) => ({ content, page: pageNo, size: 10, totalElements: 2, totalPages: 2 })
    const first = { ...fixture('p-one'), savedByMe: true }
    queryClient.setQueryData(postKeys.feed('for-you', []), {
      pages: [page([first], 0), page([fixture('p-none')], 1)],
      pageParams: [0, 1],
    })
    renderWithI18n(
      <QueryClientProvider client={queryClient}>
        <FeedHarness />
      </QueryClientProvider>,
      { savePost: savePostLocales.en },
    )

    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getAllByRole('button', { name: 'Remove from saved' })).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument()
  })

  it('rolls back only the target post on page 2 when its save fails', async () => {
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/save`, async () => {
        await delay(100)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }),
    )
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
    const page = (content: PostDto[], pageNo: number) => ({ content, page: pageNo, size: 10, totalElements: 2, totalPages: 2 })
    const first = { ...fixture('p-one'), savedByMe: true }
    queryClient.setQueryData(postKeys.feed('for-you', []), {
      pages: [page([first], 0), page([fixture('p-none')], 1)],
      pageParams: [0, 1],
    })
    renderWithI18n(
      <QueryClientProvider client={queryClient}>
        <FeedHarness />
      </QueryClientProvider>,
      { savePost: savePostLocales.en },
    )

    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getAllByRole('button', { name: 'Remove from saved' })).toHaveLength(2)

    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Remove from saved' })).toHaveLength(1))
    // Page 2 is back to unsaved, page 1 keeps its saved state
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Remove from saved' })).toHaveAttribute('aria-pressed', 'true')
  })
})
