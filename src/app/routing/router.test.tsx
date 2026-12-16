import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { renderWithI18n } from '@/shared/lib/testing'
import { homePageLocales } from '@/pages/home'
import { loginLocales } from '@/pages/login'
import { friendsPageLocales } from '@/pages/friends'
import { headerLocales } from '@/widgets/header'
import { mobileTopBarLocales } from '@/widgets/mobile-top-bar'
import { userLocales } from '@/entities/user'
import { tokenStorage } from '@/shared/api'
import { routes } from './router.tsx'

const namespaces = {
  homePage: homePageLocales.en,
  login: loginLocales.en,
  friendsPage: friendsPageLocales.en,
  header: headerLocales.en,
  mobileTopBar: mobileTopBarLocales.en,
  user: userLocales.en,
}

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  renderWithI18n(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
    namespaces,
  )
}

function allLazyRoutes(list: RouteObject[] = routes): [string, RouteObject][] {
  return list.flatMap((route) => [
    ...(route.lazy ? ([[route.path ?? 'index', route]] as [string, RouteObject][]) : []),
    ...allLazyRoutes(route.children ?? []),
  ])
}

describe('lazy routes', () => {
  beforeEach(() => tokenStorage.set({ accessToken: 'a', refreshToken: 'r' }))
  afterEach(() => tokenStorage.clear())

  it('loads and renders the page for a lazy route', async () => {
    renderAt('/')
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('loads a standalone auth page outside the app layout', async () => {
    tokenStorage.clear()
    renderAt('/login')
    expect(
      await screen.findByRole('heading', { level: 1, name: loginLocales.en.welcomeBack }),
    ).toBeInTheDocument()
  })

  it('loads a nested page inside the app layout', async () => {
    renderAt('/friends')
    expect(
      await screen.findByRole('heading', { level: 1, name: friendsPageLocales.en.friendsPage.title }),
    ).toBeInTheDocument()
  })

  it('shows a loading fallback while the route chunk is loading', async () => {
    renderAt('/friends')
    expect(screen.getAllByRole('status').length).toBeGreaterThan(0)
    expect(
      await screen.findByRole('heading', { level: 1, name: friendsPageLocales.en.friendsPage.title }),
    ).toBeInTheDocument()
  })

  it.each(allLazyRoutes())('resolves the lazy module for %s', async (_path, route) => {
    const lazy = route.lazy as () => Promise<{ Component?: unknown }>
    const module = await lazy()
    expect(module.Component).toBeTypeOf('function')
  })
})

describe('private routes', () => {
  afterEach(() => tokenStorage.clear())

  it('sends a visitor without a session to the login page', async () => {
    tokenStorage.clear()
    renderAt('/friends')

    expect(
      await screen.findByRole('heading', { level: 1, name: loginLocales.en.welcomeBack }),
    ).toBeInTheDocument()
  })

  it('keeps register open without a session', async () => {
    tokenStorage.clear()
    renderAt('/register')

    expect(await screen.findByRole('main')).toBeInTheDocument()
  })
})
