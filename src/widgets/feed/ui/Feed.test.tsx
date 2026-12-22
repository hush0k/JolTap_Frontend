import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { http, HttpResponse } from 'msw'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { MemoryRouter, useLocation, useNavigationType } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { postLocales } from '@/entities/post'
import { feedFixtures, postHandlers } from '@/entities/post/mocks'
import { routeLocales } from '@/entities/route'
import { routeFixtures, routeHandlers } from '@/entities/route/mocks'
import { likePostLocales } from '@/features/like-post'
import { likePostHandlers } from '@/features/like-post/mocks'
import { savePostLocales } from '@/features/save-post'
import { savePostHandlers } from '@/features/save-post/mocks'
import { server } from '@/shared/api/mocks/server'
import { commonLocales, env } from '@/shared/config'
import { renderWithI18n } from '@/shared/lib/testing'
import { feedLocales } from '../locales'
import { Feed } from './Feed'

// The tests below rely on the order of the server; mixing is covered in shufflePages.test.ts
vi.mock('../lib/shufflePages', () => ({ shufflePages: <T,>(pages: T[][]) => pages.flat() }))

function Where() {
  const { search } = useLocation()
  const navigationType = useNavigationType()
  return (
    <>
      <p data-testid="search">{search}</p>
      <p data-testid="nav-type">{navigationType}</p>
    </>
  )
}

const renderFeed = (url = '/') => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return renderWithI18n(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[url]}>
        <Feed />
        <Where />
      </MemoryRouter>
    </QueryClientProvider>,
    {
      feed: feedLocales.en,
      post: postLocales.en,
      route: routeLocales.en,
      likePost: likePostLocales.en,
      savePost: savePostLocales.en,
    },
  )
}

// Same tree in Russian, to check the ru texts (renderWithI18n is fixed to en)
const renderFeedRu = (url = '/') => {
  const i18n = createInstance()
  void i18n.use(initReactI18next).init({
    lng: 'ru',
    defaultNS: 'common',
    resources: {
      ru: {
        common: commonLocales.ru,
        feed: feedLocales.ru,
        post: postLocales.ru,
        route: routeLocales.ru,
        likePost: likePostLocales.ru,
        savePost: savePostLocales.ru,
      },
    },
    interpolation: { escapeValue: false },
  })
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[url]}>
          <Feed />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nextProvider>,
  )
}

const feedPost = (i: number) => `Feed post ${i} (${['mountains', 'cities', 'lakes', 'hikes', 'auto'][i % 5]})`

// Controllable IntersectionObserver
type Observer = { callback: IntersectionObserverCallback; disconnected: boolean }
let observers: Observer[] = []
const triggerIntersection = () =>
  act(() => {
    observers
      .filter((o) => !o.disconnected)
      .forEach((o) => o.callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver))
  })

let mediaListeners: (() => void)[] = []
let isWide = false
const setWidth = (wide: boolean) => {
  isWide = wide
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return isWide
    },
    media: query,
    addEventListener: (_: string, listener: () => void) => mediaListeners.push(listener),
    removeEventListener: (_: string, listener: () => void) => {
      mediaListeners = mediaListeners.filter((l) => l !== listener)
    },
  }))
}
// Simulates a viewport resize across the md breakpoint
const resizeTo = (wide: boolean) =>
  act(() => {
    isWide = wide
    mediaListeners.forEach((listener) => listener())
  })

beforeEach(() => {
  observers = []
  mediaListeners = []
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private entry: Observer
      constructor(callback: IntersectionObserverCallback) {
        this.entry = { callback, disconnected: false }
        observers.push(this.entry)
      }
      observe() {}
      unobserve() {}
      disconnect() {
        this.entry.disconnected = true
      }
    },
  )
  setWidth(false)
  server.use(...postHandlers, ...routeHandlers, ...likePostHandlers, ...savePostHandlers)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

// Holds the /posts requests that match `match` until the returned release() is called.
// Returning undefined after the gate lets MSW fall through to postHandlers, which answer the request.
function gatePosts(match: (params: URLSearchParams) => boolean) {
  let release = () => {}
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  server.use(
    http.get(`${env.apiRootUrl}/post`, async ({ request }) => {
      if (!match(new URL(request.url).searchParams)) return undefined
      await gate
      return undefined
    }),
  )
  return release
}

const emptyPage = () => HttpResponse.json({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 })

describe('Feed', () => {
  it('shows a skeleton, then the first page of posts', async () => {
    renderFeed()
    expect(document.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThan(0)
    expect(await screen.findByText(feedPost(0))).toBeInTheDocument()
    expect(screen.getByText(feedPost(9))).toBeInTheDocument()
    expect(screen.queryByText(feedPost(10))).toBeNull()
  })

  it('switches tabs, updates the URL and loads other data', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    expect(screen.getByRole('tab', { name: 'For you' })).toHaveAttribute('aria-selected', 'true')

    await user.click(screen.getByRole('tab', { name: 'Friends' }))
    expect(screen.getByTestId('search')).toHaveTextContent('?tab=friends')
    expect(screen.getByRole('tab', { name: 'Friends' })).toHaveAttribute('aria-selected', 'true')
    expect(await screen.findByText(feedPost(3))).toBeInTheDocument()
    expect(screen.queryByText(feedPost(1))).toBeNull()
  })

  it('falls back to the first tab for an unknown tab in the URL', async () => {
    renderFeed('/?tab=bogus')
    expect(screen.getByRole('tab', { name: 'For you' })).toHaveAttribute('aria-selected', 'true')
    await screen.findByText(feedPost(0))
  })

  it('opens the tab from the URL on first load', async () => {
    renderFeed('/?tab=nearby')
    expect(screen.getByRole('tab', { name: 'Nearby' })).toHaveAttribute('aria-selected', 'true')
    expect(await screen.findByText(feedPost(2))).toBeInTheDocument()
    expect(screen.queryByText(feedPost(1))).toBeNull()
  })

  it('moves to the next tab with the arrow key', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))

    await user.click(screen.getByRole('tab', { name: 'For you' }))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Nearby' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByTestId('search')).toHaveTextContent('?tab=nearby')
    expect(await screen.findByText(feedPost(2))).toBeInTheDocument()
  })

  it('keeps the active filters when the tab changes', async () => {
    const user = userEvent.setup()
    renderFeed('/?filters=lakes')
    await screen.findByText(feedPost(2))

    await user.click(screen.getByRole('tab', { name: 'Friends' }))
    expect(screen.getByTestId('search')).toHaveTextContent('filters=lakes')
    expect(screen.getByTestId('search')).toHaveTextContent('tab=friends')
    // Lakes and friends overlap on index 12 only among the first page
    expect(await screen.findByText(feedPost(12))).toBeInTheDocument()
    expect(screen.queryByText(feedPost(2))).toBeNull()
  })

  it('shows the skeleton instead of the old posts while a tab loads', async () => {
    const release = gatePosts((params) => params.get('tab') === 'friends')
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))

    await user.click(screen.getByRole('tab', { name: 'Friends' }))
    expect(screen.queryByText(feedPost(0))).toBeNull()
    expect(document.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThan(0)

    release()
    expect(await screen.findByText(feedPost(3))).toBeInTheDocument()
  })

  it('keeps the previous posts visible while a filter loads', async () => {
    const release = gatePosts((params) => params.get('category') === 'mountains')
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(1))

    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await user.click(within(screen.getByRole('dialog', { name: 'Categories' })).getByRole('button', { name: 'Mountains' }))
    expect(screen.getByText(feedPost(1))).toBeInTheDocument()
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull()

    release()
    await waitFor(() => expect(screen.queryByText(feedPost(1))).toBeNull())
    expect(screen.getByText(feedPost(5))).toBeInTheDocument()
  })

  it('shows the number of active filters on the filters button', async () => {
    renderFeed('/?filters=lakes,hikes')
    const button = screen.getByRole('button', { name: 'Filters, 2 active' })
    expect(within(button).getByText('2')).toBeInTheDocument()
    await screen.findByText(feedPost(2))
  })

  it('has no badge without filters', async () => {
    renderFeed()
    const button = screen.getByRole('button', { name: 'Filters' })
    expect(within(button).queryByText(/\d/)).toBeNull()
    await screen.findByText(feedPost(0))
  })

  it('shows active filters in the fixed category order and ignores unknown names', async () => {
    renderFeed('/?filters=hikes,lakes,bogus')
    expect(screen.getByText('Lakes, Hikes')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filters, 2 active' })).toBeInTheDocument()
    expect(await screen.findByText(feedPost(2))).toBeInTheDocument()
  })

  it('updates the badge while choosing categories in the sheet', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))

    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const sheet = screen.getByRole('dialog', { name: 'Categories' })
    await user.click(within(sheet).getByRole('button', { name: 'Mountains' }))
    await user.click(within(sheet).getByRole('button', { name: 'Lakes' }))
    expect(screen.getByRole('button', { name: 'Filters, 2 active' })).toBeInTheDocument()
    expect(new URLSearchParams(screen.getByTestId('search').textContent ?? '').get('filters')).toBe('mountains,lakes')
  })

  it('moves focus into the sheet on open and back to the trigger on Done', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    const trigger = screen.getByRole('button', { name: 'Filters' })

    await user.click(trigger)
    const sheet = screen.getByRole('dialog', { name: 'Categories' })
    expect(sheet).toContainElement(document.activeElement as HTMLElement)

    await user.click(within(sheet).getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('applies a filter from the sheet, then resets it', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))

    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const sheet = screen.getByRole('dialog', { name: 'Categories' })
    await user.click(within(sheet).getByRole('button', { name: 'Mountains' }))
    expect(within(sheet).getByRole('button', { name: 'Mountains' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('search')).toHaveTextContent('?filters=mountains')
    await user.click(within(sheet).getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('dialog')).toBeNull()

    await waitFor(() => expect(screen.queryByText(feedPost(1))).toBeNull())
    expect(screen.getByText(feedPost(5))).toBeInTheDocument()
    expect(screen.getByText('Filters:')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByTestId('search')).toHaveTextContent('')
    expect(screen.queryByText('Filters:')).toBeNull()
    expect(await screen.findByText(feedPost(1))).toBeInTheDocument()
  })

  it('replaces the history entry when filters change', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await user.click(within(screen.getByRole('dialog', { name: 'Categories' })).getByRole('button', { name: 'Lakes' }))
    expect(screen.getByTestId('search')).toHaveTextContent('?filters=lakes')
    expect(screen.getByTestId('nav-type')).toHaveTextContent('REPLACE')
  })

  it('closes the sheet on Escape and returns focus to the button', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    const trigger = screen.getByRole('button', { name: 'Filters' })
    await user.click(trigger)
    expect(screen.getByRole('dialog', { name: 'Categories' })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('shows the empty state for a filter with no posts and recovers on reset', async () => {
    server.use(
      http.get(`${env.apiRootUrl}/post`, ({ request }) =>
        new URL(request.url).searchParams.get('category') ? emptyPage() : undefined,
      ),
    )
    const user = userEvent.setup()
    renderFeed('/?filters=mountains')
    expect(await screen.findByText('Nothing here yet')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(await screen.findByText(feedPost(0))).toBeInTheDocument()
    expect(screen.queryByText('Nothing here yet')).toBeNull()
  })

  it('announces the result count after a filter change', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    expect(screen.getByRole('status')).toBeEmptyDOMElement()

    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await user.click(within(screen.getByRole('dialog', { name: 'Categories' })).getByRole('button', { name: 'Mountains' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Posts shown: 5'))
  })

  it('shows the empty state', async () => {
    server.use(http.get(`${env.apiRootUrl}/post`, () => emptyPage()))
    renderFeed()
    expect(await screen.findByText('Nothing here yet')).toBeInTheDocument()
    expect(screen.queryByText(/You have seen it all/)).toBeNull()
  })

  it('shows an error and recovers on retry', async () => {
    const user = userEvent.setup()
    server.use(http.get(`${env.apiRootUrl}/post`, () => HttpResponse.json({ message: 'boom' }, { status: 500 })))
    renderFeed()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the feed')

    server.use(...postHandlers)
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText(feedPost(0))).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('shows the end text right away when everything fits on one page', async () => {
    renderFeed('/?tab=friends')
    await screen.findByText(feedPost(0))
    expect(screen.getByText('You have seen it all. New posts will appear here.')).toBeInTheDocument()
  })

  it('fetches page 2 from the sentinel and finishes with the end text', async () => {
    renderFeed()
    await screen.findByText(feedPost(0))
    await waitFor(() => expect(observers.some((o) => !o.disconnected)).toBe(true))
    expect(screen.queryByText(feedPost(10))).toBeNull()

    triggerIntersection()
    expect(await screen.findByText(feedPost(10))).toBeInTheDocument()
    await waitFor(() => expect(observers.some((o) => !o.disconnected)).toBe(true))

    triggerIntersection()
    expect(await screen.findByText(feedPost(feedFixtures.length - 1))).toBeInTheDocument()
    expect(await screen.findByText('You have seen it all. New posts will appear here.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull()
  })

  // Possible issue: two sentinel callbacks before the observer is disconnected make fetchNextPage cancel and refetch page 2
  it('requests a page only once while the sentinel fires repeatedly', async () => {
    const pageRequests: string[] = []
    const release = gatePosts((params) => params.get('page') === '1')
    server.use(
      http.get(`${env.apiRootUrl}/post`, ({ request }) => {
        const page = new URL(request.url).searchParams.get('page')
        if (page === '1') pageRequests.push(page)
        return undefined
      }),
    )
    renderFeed()
    await screen.findByText(feedPost(0))
    await waitFor(() => expect(observers.some((o) => !o.disconnected)).toBe(true))

    triggerIntersection()
    triggerIntersection()
    release()
    expect(await screen.findByText(feedPost(10))).toBeInTheDocument()
    expect(pageRequests).toHaveLength(1)
  })

  it('keeps the posts when page 2 fails and retries from Load more', async () => {
    let fail = true
    server.use(
      http.get(`${env.apiRootUrl}/post`, ({ request }) => {
        const page = new URL(request.url).searchParams.get('page')
        return page === '1' && fail ? HttpResponse.json({ message: 'boom' }, { status: 500 }) : undefined
      }),
    )
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    await waitFor(() => expect(observers.some((o) => !o.disconnected)).toBe(true))

    triggerIntersection()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the feed')
    expect(screen.getByText(feedPost(0))).toBeInTheDocument()

    fail = false
    await user.click(screen.getByRole('button', { name: 'Load more' }))
    expect(await screen.findByText(feedPost(10))).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  // Possible issue: after a failed page the sentinel kept firing and retried in a loop
  it('stops auto-loading after a failed page and leaves Load more as a manual retry', async () => {
    let pageRequests = 0
    server.use(
      http.get(`${env.apiRootUrl}/post`, ({ request }) => {
        if (new URL(request.url).searchParams.get('page') !== '1') return undefined
        pageRequests += 1
        return HttpResponse.json({ message: 'boom' }, { status: 500 })
      }),
    )
    renderFeed()
    await screen.findByText(feedPost(0))
    await waitFor(() => expect(observers.some((o) => !o.disconnected)).toBe(true))

    triggerIntersection()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the feed')
    expect(observers.every((o) => o.disconnected)).toBe(true)
    triggerIntersection()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(pageRequests).toBe(1)
    expect(screen.getByRole('button', { name: 'Load more' })).toBeInTheDocument()
  })

  it('has a Load more button as a fallback', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    await user.click(screen.getByRole('button', { name: 'Load more' }))
    expect(await screen.findByText(feedPost(10))).toBeInTheDocument()
  })

  it('announces the result count after a tab change, not on first load', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    expect(screen.getByRole('status')).toBeEmptyDOMElement()

    await user.click(screen.getByRole('tab', { name: 'Friends' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Posts shown: 8'))
  })

  it('likes a post from the feed optimistically', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    const [first] = screen.getAllByRole('button', { name: /^Like, / })
    expect(first).toHaveAccessibleName('Like, 0 likes')

    await user.click(first)
    expect(screen.getByRole('button', { name: 'Unlike, 1 like' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('unlikes a liked post on the next click', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))

    await user.click(screen.getAllByRole('button', { name: /^Like, / })[0])
    await user.click(await screen.findByRole('button', { name: 'Unlike, 1 like' }))
    expect(await screen.findByRole('button', { name: 'Like, 0 likes' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('rolls back the optimistic like when the server fails', async () => {
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    let likeRequests = 0
    server.use(
      http.put(`${env.apiRootUrl}/post/:id/like`, async () => {
        likeRequests += 1
        await gate
        return HttpResponse.json({ message: 'boom' }, { status: 500 })
      }),
    )
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))

    await user.click(screen.getAllByRole('button', { name: /^Like, / })[0])
    // Held on the server: the optimistic state is visible
    expect(screen.getByRole('button', { name: 'Unlike, 1 like' })).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(likeRequests).toBe(1))

    release()
    expect(await screen.findByRole('button', { name: 'Like, 0 likes' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('renders Russian texts from the feed locale', async () => {
    renderFeedRu('/?tab=friends')
    expect(screen.getByRole('tab', { name: 'Друзья' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Для вас' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Фильтры' })).toBeInTheDocument()
    expect(await screen.findByText('Ты всё посмотрел. Новые посты появятся здесь.')).toBeInTheDocument()
  })

  describe('from md', () => {
    beforeEach(() => setWidth(true))

    it('opens a popover, closes it on Escape and returns focus', async () => {
      const user = userEvent.setup()
      renderFeed()
      await screen.findByText(feedPost(0))
      const trigger = screen.getByRole('button', { name: 'Filters' })
      await user.click(trigger)
      expect(trigger).toHaveAttribute('aria-expanded', 'true')
      const popover = screen.getByRole('dialog', { name: 'Categories' })
      expect(within(popover).getByRole('button', { name: 'Lakes' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Done' })).toBeNull()

      await user.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(trigger).toHaveFocus()
    })

    it('closes the popover on an outside click and keeps it open on an inside click', async () => {
      const user = userEvent.setup()
      renderFeed()
      await screen.findByText(feedPost(0))
      await user.click(screen.getByRole('button', { name: 'Filters' }))
      await user.click(screen.getByRole('button', { name: 'Lakes' }))
      expect(screen.getByRole('dialog', { name: 'Categories' })).toBeInTheDocument()

      await user.click(document.body)
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('focuses the first category chip when the popover opens', async () => {
      const user = userEvent.setup()
      renderFeed()
      await screen.findByText(feedPost(0))
      await user.click(screen.getByRole('button', { name: 'Filters' }))
      const popover = screen.getByRole('dialog', { name: 'Categories' })
      expect(within(popover).getByRole('button', { name: 'Mountains' })).toHaveFocus()
    })

    // Possible issue: the popover cleanup moved focus to the trigger on any close, including a width change
    it('does not move focus to the trigger when the popover closes because the width shrinks', async () => {
      const user = userEvent.setup()
      renderFeed()
      await screen.findByText(feedPost(0))
      const trigger = screen.getByRole('button', { name: 'Filters' })
      await user.click(trigger)
      expect(screen.getByRole('dialog', { name: 'Categories' })).toBeInTheDocument()
      expect(trigger).not.toHaveFocus()

      resizeTo(false)
      expect(trigger).not.toHaveFocus()
    })

    it('closes the popover when the viewport narrows below md, without opening the sheet', async () => {
      const user = userEvent.setup()
      renderFeed()
      await screen.findByText(feedPost(0))
      const trigger = screen.getByRole('button', { name: 'Filters' })
      await user.click(trigger)
      expect(screen.getByRole('dialog', { name: 'Categories' })).toBeInTheDocument()

      resizeTo(false)
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(trigger).toHaveAttribute('aria-expanded', 'false')
    })

    // Possible issue: the popover cleanup always moves focus back to the trigger, even after an outside click
    it('does not move focus back to the trigger after an outside click', async () => {
      const user = userEvent.setup()
      renderFeed()
      await screen.findByText(feedPost(0))
      const trigger = screen.getByRole('button', { name: 'Filters' })
      await user.click(trigger)
      expect(screen.getByRole('dialog', { name: 'Categories' })).toBeInTheDocument()

      await user.click(document.body)
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(trigger).not.toHaveFocus()
    })
  })

  it('closes the sheet when the viewport widens to md, without opening the popover', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    expect(screen.getByRole('dialog', { name: 'Categories' })).toBeInTheDocument()

    resizeTo(true)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('places a route card after 2-4 posts', async () => {
    renderFeed()
    await screen.findByText(feedPost(0))
    const heading = await screen.findByRole('heading', { name: routeFixtures[0].title })
    const route: Element | null = heading.closest('article')
    const routeIndex = Array.from(document.querySelectorAll<Element>('article')).indexOf(route as Element)
    expect(routeIndex).toBeGreaterThanOrEqual(2)
    expect(routeIndex).toBeLessThanOrEqual(4)
  })

  it('shows only posts when routes fail to load', async () => {
    server.use(http.get(`${env.apiRootUrl}/routes`, () => HttpResponse.json({ message: 'boom' }, { status: 500 })))
    renderFeed()
    expect(await screen.findByText(feedPost(9))).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

// Route-related checks: what the user sees around route cards and which routes pages were requested
describe('Feed route placement', () => {
  const routeTitles = routeFixtures.map((r) => r.title)
  const isRouteArticle = (article: Element) => routeTitles.some((title) => article.textContent?.includes(title))
  const articles = () => Array.from(document.querySelectorAll('article'))
  const feedOrder = () => articles().map((article) => article.textContent ?? '')
  // Number of post cards before each route card, e.g. [2, 3] means: 2 posts, route, 3 posts, route
  const routeGapPattern = () => {
    const pattern: number[] = []
    let posts = 0
    articles().forEach((article) => {
      if (isRouteArticle(article)) {
        pattern.push(posts)
        posts = 0
      } else {
        posts += 1
      }
    })
    return pattern
  }

  // Counts /routes requests by page; the handler falls through so routeHandlers still answer
  let routePages: string[] = []
  beforeEach(() => {
    routePages = []
    server.use(
      http.get(`${env.apiRootUrl}/routes`, ({ request }) => {
        routePages.push(new URL(request.url).searchParams.get('page') ?? '0')
        return undefined
      }),
    )
  })

  // Holds the /routes requests until the returned release() is called
  function gateRoutes() {
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    server.use(
      http.get(`${env.apiRootUrl}/routes`, async () => {
        await gate
        return undefined
      }),
    )
    return release
  }

  it('keeps the already shown order after Load more', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    await screen.findByRole('heading', { name: routeFixtures[0].title })
    const before = feedOrder()
    expect(before.length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Load more' }))
    expect(await screen.findByText(feedPost(10))).toBeInTheDocument()
    expect(feedOrder().slice(0, before.length)).toEqual(before)
  })

  it('shows the posts first and places a route when the routes arrive later', async () => {
    const release = gateRoutes()
    renderFeed()
    await screen.findByText(feedPost(0))
    // No routes yet: the list is cut at the first route slot, so only 2-4 posts are visible
    expect(articles().length).toBeGreaterThanOrEqual(2)
    expect(articles().length).toBeLessThanOrEqual(4)
    expect(articles().every((article) => !isRouteArticle(article))).toBe(true)

    release()
    expect(await screen.findByRole('heading', { name: routeFixtures[0].title })).toBeInTheDocument()
    expect(articles().length).toBeGreaterThan(4)
  })

  it('fetches the next routes page when the list reaches a route slot without a route', async () => {
    const user = userEvent.setup()
    renderFeed()
    await screen.findByText(feedPost(0))
    // Route page 0 holds 5 routes; 24 posts reach at least 6 route slots
    for (let i = 0; i < 3 && screen.queryByRole('button', { name: 'Load more' }); i++) {
      await user.click(screen.getByRole('button', { name: 'Load more' }))
      await waitFor(() => expect(screen.queryByRole('button', { name: 'Loading' })).toBeNull())
    }
    expect(await screen.findByRole('heading', { name: routeFixtures[5].title })).toBeInTheDocument()
    expect(routePages).toContain('1')
  })

  it('places routes after 2-4 posts on every slot of the first batch', async () => {
    renderFeed()
    await screen.findByText(feedPost(0))
    await screen.findByRole('heading', { name: routeFixtures[1].title })
    const pattern = routeGapPattern()
    expect(pattern.length).toBeGreaterThan(0)
    // The first gap is measured from the feed start; the last one is partial and not checked
    pattern.slice(0, -1).forEach((gap) => {
      expect(gap).toBeGreaterThanOrEqual(2)
      expect(gap).toBeLessThanOrEqual(4)
    })
  })

  it('changes the route placement when the tab changes and restores it when the tab comes back', async () => {
    // Fixed session seed so the test does not depend on Math.random
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0.5)
    try {
      const user = userEvent.setup()
      renderFeed()
      await screen.findByText(feedPost(0))
      await screen.findByRole('heading', { name: routeFixtures[1].title })
      const forYou = routeGapPattern()

      await user.click(screen.getByRole('tab', { name: 'Nearby' }))
      await screen.findByText(feedPost(2))
      await screen.findByRole('heading', { name: routeFixtures[1].title })
      const nearby = routeGapPattern()
      expect(nearby).not.toEqual(forYou)

      await user.click(screen.getByRole('tab', { name: 'For you' }))
      await screen.findByText(feedPost(0))
      await screen.findByRole('heading', { name: routeFixtures[1].title })
      expect(routeGapPattern()).toEqual(forYou)
    } finally {
      spy.mockRestore()
    }
  })

  it('changes the route placement when a filter changes', async () => {
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0.5)
    try {
      const user = userEvent.setup()
      renderFeed()
      await screen.findByText(feedPost(0))
      await screen.findByRole('heading', { name: routeFixtures[1].title })
      const unfiltered = routeGapPattern()

      await user.click(screen.getByRole('button', { name: 'Filters' }))
      await user.click(within(screen.getByRole('dialog', { name: 'Categories' })).getByRole('button', { name: 'Lakes' }))
      await waitFor(() => expect(screen.queryByText(feedPost(0))).toBeNull())
      await waitFor(() => expect(screen.getByText(feedPost(2))).toBeInTheDocument())
      await screen.findByRole('heading', { name: routeFixtures[1].title })
      expect(routeGapPattern()).not.toEqual(unfiltered)
    } finally {
      spy.mockRestore()
    }
  })

  it('shows no route card when the post feed is empty, even with routes loaded', async () => {
    server.use(http.get(`${env.apiRootUrl}/post`, () => emptyPage()))
    renderFeed()
    expect(await screen.findByText('Nothing here yet')).toBeInTheDocument()
    await waitFor(() => expect(routePages).toContain('0'))
    expect(articles()).toHaveLength(0)
  })

  it('does not request more routes when the post feed is empty', async () => {
    server.use(http.get(`${env.apiRootUrl}/post`, () => emptyPage()))
    renderFeed()
    expect(await screen.findByText('Nothing here yet')).toBeInTheDocument()
    await waitFor(() => expect(routePages).toContain('0'))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(routePages).not.toContain('1')
  })

  it('does not request more routes when the posts end before a route slot', async () => {
    renderFeed('/?tab=friends')
    await screen.findByText(feedPost(0))
    await screen.findByRole('heading', { name: routeFixtures[0].title })
    await waitFor(() => expect(routePages).toContain('0'))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(routePages).not.toContain('1')
  })

  it('keeps the route placement above the old posts while a filter is loading', async () => {
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0.5)
    try {
      const user = userEvent.setup()
      renderFeed()
      await screen.findByText(feedPost(0))
      await screen.findByRole('heading', { name: routeFixtures[1].title })
      const before = feedOrder()

      const release = gatePosts((params) => params.has('category'))
      await user.click(screen.getByRole('button', { name: 'Filters' }))
      await user.click(within(screen.getByRole('dialog', { name: 'Categories' })).getByRole('button', { name: 'Lakes' }))
      // Old posts stay on screen while the filtered page is pending, and their layout must not reshuffle
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(screen.getByText(feedPost(0))).toBeInTheDocument()
      expect(feedOrder()).toEqual(before)
      release()
    } finally {
      spy.mockRestore()
    }
  })
})
