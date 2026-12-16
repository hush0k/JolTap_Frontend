import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/api/mocks/server'
import { renderWithI18n } from '@/shared/lib/testing'
import { userHandlers, userResponses } from '@/entities/user/mocks'
import { headerLocales } from '../locales'
import { ProfileLink } from './ProfileLink'

const renderLink = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return renderWithI18n(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ProfileLink />
      </MemoryRouter>
    </QueryClientProvider>,
    { header: headerLocales.en },
  )
}

describe('ProfileLink', () => {
  it('links to the profile and shows the name, username and rank', async () => {
    server.use(...userHandlers)
    renderLink()
    const link = await screen.findByRole('link', { name: /Aigerim Sadykova/ })
    expect(link).toHaveAttribute('href', '/profile')
    expect(screen.getByText('@aigerim')).toBeInTheDocument()
    expect(screen.getByText('Pathfinder')).toBeInTheDocument()
    expect(screen.queryByText(/no rank/)).not.toBeInTheDocument()
  })

  it('exposes the display name plus "Open profile" as the accessible name', async () => {
    server.use(...userHandlers)
    renderLink()
    const link = await screen.findByRole('link', { name: /Aigerim Sadykova/ })
    expect(link).toHaveAccessibleName('Aigerim Sadykova Open profile')
  })

  it('exposes the username plus "Open profile" when there is no display name', async () => {
    server.use(http.get('*/users/:id', () => HttpResponse.json({ ...userResponses[0], firstName: null, lastName: null })), ...userHandlers)
    renderLink()
    expect(await screen.findByRole('link', { name: /aigerim/ })).toHaveAccessibleName('aigerim Open profile')
  })

  it('exposes "Profile" plus "Open profile" as the accessible name when there is no user', async () => {
    server.use(http.get('*/users/:id', () => HttpResponse.json({ message: 'Server error' }, { status: 500 })), ...userHandlers)
    renderLink()
    const link = await screen.findByRole('link', { name: /Profile/ })
    expect(link).toHaveAccessibleName('Profile Open profile')
  })

  it('shows "no rank" with a hint button when the user has no rank', async () => {
    server.use(http.get('*/users/:id', () => HttpResponse.json({ ...userResponses[0], rankId: null })), ...userHandlers)
    renderLink()
    expect(await screen.findByText(/no rank/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'How to get a rank?' })).toBeInTheDocument()
    expect(screen.queryByText('Pathfinder')).not.toBeInTheDocument()
  })

  it('falls back to the username when there is no display name', async () => {
    server.use(http.get('*/users/:id', () => HttpResponse.json({ ...userResponses[0], firstName: null, lastName: null })), ...userHandlers)
    renderLink()
    expect(await screen.findByRole('link', { name: /aigerim/ })).toBeInTheDocument()
  })

  it('shows a loading skeleton instead of the generic profile link while loading', async () => {
    server.use(...userHandlers)
    renderLink()
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Aigerim Sadykova/ })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('keeps the generic profile link when /users/:id fails', async () => {
    server.use(http.get('*/users/:id', () => HttpResponse.json({ message: 'Server error' }, { status: 500 })), ...userHandlers)
    renderLink()
    await waitFor(() => expect(screen.getByRole('link', { name: /Profile/ })).toBeInTheDocument())
    expect(screen.queryByText('Pathfinder')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'How to get a rank?' })).not.toBeInTheDocument()
  })

  it('shows the rank hint when the help button is focused', async () => {
    server.use(http.get('*/users/:id', () => HttpResponse.json({ ...userResponses[0], rankId: null })), ...userHandlers)
    renderLink()
    const help = await screen.findByRole('button', { name: 'How to get a rank?' })
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveAttribute('aria-hidden', 'true')
    act(() => help.focus())
    expect(screen.getByRole('tooltip')).toHaveTextContent('How to get a rank?')
    expect(help).toHaveAttribute('aria-describedby', expect.stringContaining(screen.getByRole('tooltip').id))
  })

  it('the help button is a separate control from the profile link', async () => {
    server.use(http.get('*/users/:id', () => HttpResponse.json({ ...userResponses[0], rankId: null })), ...userHandlers)
    renderLink()
    const help = await screen.findByRole('button', { name: 'How to get a rank?' })
    expect(screen.getByRole('link', { name: /Aigerim Sadykova/ })).not.toContainElement(help)
  })

  it('the help button has an enlarged touch area', async () => {
    server.use(http.get('*/users/:id', () => HttpResponse.json({ ...userResponses[0], rankId: null })), ...userHandlers)
    renderLink()
    const help = await screen.findByRole('button', { name: 'How to get a rank?' })
    expect(help).toHaveClass('relative', 'before:-inset-3')
  })
})
