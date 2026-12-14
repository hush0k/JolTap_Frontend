import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/api/mocks/server'
import { renderWithI18n } from '@/shared/lib/testing'
import { userHandlers } from '@/entities/user/mocks'
import { headerLocales } from '../locales'
import { Header } from './Header'

function Where() {
  const { pathname, search } = useLocation()
  return <p data-testid="where">{pathname + search}</p>
}

const renderHeader = (path = '/') => {
  server.use(...userHandlers)
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return renderWithI18n(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Header />
        <Where />
      </MemoryRouter>
    </QueryClientProvider>,
    { header: headerLocales.en },
  )
}

const nav = () => screen.getByRole('navigation', { name: 'Main navigation' })

describe('Header', () => {
  it('has the main navigation with five links', () => {
    renderHeader()
    const links = nav().querySelectorAll('a')
    expect([...links].map((a) => a.textContent)).toEqual(['Feed', 'Companions', 'Routes', 'Friends', 'Rating'])
  })

  it.each([
    ['/', 'Feed'],
    ['/routes', 'Routes'],
    ['/friends', 'Friends'],
    ['/rating', 'Rating'],
  ])('marks the link for %s as the current page', (path, name) => {
    renderHeader(path)
    expect(screen.getByRole('link', { name })).toHaveAttribute('aria-current', 'page')
    const current = nav().querySelectorAll('[aria-current="page"]')
    expect(current).toHaveLength(1)
  })

  it('marks no nav link as current on other pages', () => {
    renderHeader('/profile')
    expect(nav().querySelector('[aria-current]')).toBeNull()
  })

  it('the logo links to the feed', () => {
    renderHeader('/rating')
    expect(screen.getByRole('link', { name: 'JolTap' })).toHaveAttribute('href', '/')
  })

  it('submits the search to /search?q=', async () => {
    renderHeader()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'altyn emel{Enter}')
    expect(screen.getByTestId('where')).toHaveTextContent('/search?q=altyn%20emel')
  })

  it('does not search for an empty query', async () => {
    renderHeader()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), '   {Enter}')
    expect(screen.getByTestId('where')).toHaveTextContent(/^\/$/)
  })

  it('keeps Routes current on a route detail page', () => {
    renderHeader('/routes/123')
    expect(screen.getByRole('link', { name: 'Routes' })).toHaveAttribute('aria-current', 'page')
    expect(nav().querySelectorAll('[aria-current="page"]')).toHaveLength(1)
  })

  it('does not mark Routes as current on /routes/new', () => {
    renderHeader('/routes/new')
    expect(screen.getByRole('link', { name: 'Routes' })).not.toHaveAttribute('aria-current')
    expect(nav().querySelector('[aria-current]')).toBeNull()
  })

  it('the plus button is a link to the create page', async () => {
    renderHeader()
    const plus = screen.getByRole('link', { name: 'Create' })
    expect(plus).toHaveAttribute('href', '/create')
    await userEvent.click(plus)
    expect(screen.getByTestId('where')).toHaveTextContent('/create')
  })

  it('the profile link has an accessible name with the open-profile text', async () => {
    renderHeader()
    const link = await screen.findByRole('link', { name: /Open profile/ })
    expect(link).toHaveAccessibleName(/Aigerim Sadykova/)
  })

  it('has the language and theme controls and the profile link', async () => {
    renderHeader()
    expect(screen.getByRole('button', { name: 'Language' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /dark theme|light theme/ })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Aigerim Sadykova/ })).toBeInTheDocument()
  })

  it('trims the search query before navigating', async () => {
    renderHeader()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), '   altyn   {Enter}')
    expect(screen.getByTestId('where')).toHaveTextContent('/search?q=altyn')
  })

  it('encodes special characters in the search query', async () => {
    renderHeader()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'a&b?c{Enter}')
    expect(screen.getByTestId('where')).toHaveTextContent('/search?q=a%26b%3Fc')
  })

  it('shows a profile skeleton while /users/:id is loading', () => {
    server.use(http.get('*/users/:id', () => new Promise<never>(() => {})), ...userHandlers)
    renderHeader()
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Profile/ })).not.toBeInTheDocument()
    expect(screen.queryByText('@aigerim')).not.toBeInTheDocument()
  })

  it('keeps the navigation and controls usable when /users/:id fails', async () => {
    renderHeader('/routes')
    server.use(http.get('*/users/:id', () => HttpResponse.json({ message: 'Server error' }, { status: 500 })), ...userHandlers)
    await waitFor(() => expect(screen.getByRole('link', { name: /Profile/ })).toBeInTheDocument())
    expect(screen.getByRole('link', { name: 'Routes' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Language' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Create' })).toBeInTheDocument()
    expect(screen.queryByText('@aigerim')).not.toBeInTheDocument()
  })

  it('is hidden below the lg breakpoint, where the bottom tab bar takes over', () => {
    renderHeader()
    const header = screen.getByRole('banner')
    expect(header).toHaveClass('hidden', 'lg:block')
  })
})
