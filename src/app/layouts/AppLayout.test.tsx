import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { server } from '@/shared/api/mocks/server'
import { renderWithI18n } from '@/shared/lib/testing'
import { userHandlers } from '@/entities/user/mocks'
import { HomePage } from '@/pages/home'
import { homePageLocales } from '@/pages/home/locales'
import { bottomTabBarLocales } from '@/widgets/bottom-tab-bar/locales'
import { headerLocales } from '@/widgets/header/locales'
import { mobileTopBarLocales } from '@/widgets/mobile-top-bar/locales'
import { offlineRoutesLocales } from '@/widgets/offline-routes/locales'
import { AppLayout } from './AppLayout'

describe('AppLayout', () => {
  it('renders the header and the routed page with a single main and a single h1', async () => {
    server.use(...userHandlers)
    const router = createMemoryRouter([{ element: <AppLayout />, children: [{ index: true, element: <HomePage /> }] }], {
      initialEntries: ['/'],
    })
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    renderWithI18n(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
      { header: headerLocales.en, mobileTopBar: mobileTopBarLocales.en, bottomTabBar: bottomTabBarLocales.en, homePage: homePageLocales.en },
    )
    expect(await screen.findByRole('button', { name: /Aigerim Sadykova/ })).toBeInTheDocument()
    expect(screen.getAllByRole('banner').length).toBeGreaterThan(0)
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('shows the saved routes instead of the page while offline', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const router = createMemoryRouter([{ element: <AppLayout />, children: [{ index: true, element: <h1>Page</h1> }] }])
    renderWithI18n(
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
      {
        header: headerLocales.en,
        mobileTopBar: mobileTopBarLocales.en,
        bottomTabBar: bottomTabBarLocales.en,
        offlineRoutes: offlineRoutesLocales.en,
      },
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("You're offline")
    vi.restoreAllMocks()
  })
})
