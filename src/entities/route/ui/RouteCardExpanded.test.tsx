import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { ReactElement } from 'react'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { routeLocales } from '../locales'
import { routeFixtures } from '../api/fixtures'
import { RouteCard } from './RouteCard'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { route: routeLocales.en })
const byId = (id: string) => routeFixtures.find((r) => r.id === id)!

describe('RouteCard expanded: budget', () => {
  it('shows people, total, share bar, shares and a closed accordion per category', () => {
    renderWithI18n(<RouteCard route={byId('r-full')} defaultOpen />)
    expect(screen.getByText('People')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Budget shares: Transport 60%, Lodging 40%/ })).toBeInTheDocument()
    const accordion = screen.getByRole('button', { name: /Transport/ })
    expect(accordion).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Car rental')).not.toBeInTheDocument()
  })

  it('opens a category to show item details', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} defaultOpen />)
    const accordion = screen.getByRole('button', { name: /Transport/ })
    await user.click(accordion)
    expect(accordion).toHaveAttribute('aria-expanded', 'true')
    const panel = document.getElementById(accordion.getAttribute('aria-controls')!)!
    expect(within(panel).getByText('Car rental')).toBeInTheDocument()
    expect(within(panel).getByText('Per day')).toBeInTheDocument()
    expect(within(panel).getByText('SUV, 3 days')).toBeInTheDocument()
    expect(within(panel).getByText('3 x 33 000')).toBeInTheDocument()
    expect(within(panel).getByLabelText("Author's rating: 4 of 5")).toBeInTheDocument()
    expect(within(panel).getByRole('link', { name: 'Rental site' })).toHaveAttribute('href', 'https://example.com/rental')
    await user.click(accordion)
    expect(screen.queryByText('Car rental')).not.toBeInTheDocument()
  })
})

describe('RouteCard expanded: points', () => {
  it('shows the first three stops and toggles the full list', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-seven-stops')} defaultOpen />)
    expect(screen.getByRole('heading', { name: 'Route points · 7' })).toBeInTheDocument()
    expect(screen.getByText('780 km one way')).toBeInTheDocument()
    const section = within(screen.getByRole('heading', { name: 'Route points · 7' }).closest('section')!)
    expect(section.getByText('Stop 3')).toBeInTheDocument()
    expect(section.queryByText('Stop 4')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show all 7 stops' }))
    expect(section.getByText('Stop 7')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Collapse list' }))
    expect(section.queryByText('Stop 7')).not.toBeInTheDocument()
  })

  it('has no list toggle when there are three stops or fewer', () => {
    renderWithI18n(<RouteCard route={byId('r-no-comments')} defaultOpen />)
    expect(screen.queryByRole('button', { name: /Show all \d+ stops/ })).not.toBeInTheDocument()
  })
})

describe('RouteCard expanded: rating', () => {
  it('rates with the stars and announces the result', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} defaultOpen />)
    const group = screen.getByRole('radiogroup', { name: 'Your rating' })
    expect(within(group).getAllByRole('radio')).toHaveLength(5)
    await user.click(within(group).getByRole('radio', { name: '4 of 5' }))
    expect(within(group).getByRole('radio', { name: '4 of 5' })).toBeChecked()
    expect(screen.getByText('Thank you! Your rating: 4 of 5')).toHaveAttribute('aria-live', 'polite')
  })

  it('moves the rating with arrow keys', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={{ ...byId('r-full'), myRating: 2 }} defaultOpen />)
    screen.getByRole('radio', { name: '2 of 5' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: '3 of 5' })).toBeChecked()
  })
})

describe('RouteCard expanded: comments', () => {
  it('toggles comments, shows three and loads more', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} defaultOpen />)
    expect(screen.queryByText('Traveler 1')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'View all comments (12)' }))
    expect(screen.getAllByText(/Great route/)).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: 'Show more comments' }))
    expect(screen.getAllByText(/Great route/)).toHaveLength(5)
    expect(screen.queryByRole('button', { name: 'Show more comments' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hide comments' }))
    expect(screen.queryByText('Traveler 1')).not.toBeInTheDocument()
  })

  it('the collapsed view comments link expands the card with comments open', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    await user.click(screen.getByRole('button', { name: 'View all comments (12)' }))
    expect(screen.getByText('Traveler 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hide comments' })).toBeInTheDocument()
  })
})

describe('RouteCard expanded: collapse and map', () => {
  it('collapses from the bottom Collapse button', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} defaultOpen />)
    const buttons = screen.getAllByRole('button', { name: 'Collapse' })
    await user.click(buttons[buttons.length - 1])
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show all' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('enables map zoom only in the expanded state', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeEnabled()
  })
})

describe('RouteCard lightbox', () => {
  it('opens from the gallery, navigates and closes with Escape', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    await user.click(screen.getByRole('button', { name: 'Open photo 1 of 5' }))
    const dialog = screen.getByRole('dialog', { name: 'Photo viewer' })
    expect(within(dialog).getByText('Photo 1 of 5')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Next photo' }))
    expect(within(dialog).getByText('Photo 2 of 5')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Previous photo' }))
    await user.click(within(dialog).getByRole('button', { name: 'Previous photo' }))
    expect(within(dialog).getByText('Photo 5 of 5')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes with the close button', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    await user.click(screen.getByRole('button', { name: 'Open photo 2 of 5' }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
