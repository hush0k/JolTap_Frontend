import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { ReactElement } from 'react'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { routeLocales } from '../locales'
import { routeFixtures } from '../api/fixtures'
import { RouteCard } from './RouteCard'
import { RouteCardSkeleton } from './RouteCardSkeleton'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { route: routeLocales.en })
const byId = (id: string) => routeFixtures.find((r) => r.id === id)!

describe('RouteCard', () => {
  it('shows title, author, guide badge, rating and metrics', () => {
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Charyn Canyon weekend' })).toBeInTheDocument()
    expect(screen.getByText('Aigerim Sadykova')).toBeInTheDocument()
    expect(screen.getByText('Guide')).toBeInTheDocument()
    expect(screen.getByText('4.6')).toBeInTheDocument()
    expect(screen.getByText('86 ratings')).toBeInTheDocument()
    expect(screen.getByText('Difficulty: Medium')).toBeInTheDocument()
    expect(screen.getByText('25–27 September 2026')).toBeInTheDocument()
    expect(screen.getByText('3 days')).toBeInTheDocument()
    expect(screen.getByText('4 people')).toBeInTheDocument()
    expect(screen.getByText('390 km')).toBeInTheDocument()
    expect(screen.getByText('5 stops')).toBeInTheDocument()
  })

  it('hides rating, budget and dates when they are null', () => {
    renderWithI18n(<RouteCard route={{ ...byId('r-full'), rating: null, budget: null, dates: null, story: null }} />)
    expect(screen.queryByText(/ratings/)).not.toBeInTheDocument()
    expect(screen.queryByText('Trip budget')).not.toBeInTheDocument()
    expect(screen.queryByText(/September/)).not.toBeInTheDocument()
    expect(screen.queryByText("Author's story")).not.toBeInTheDocument()
  })

  it('shows +N on the third photo when there are more than three', () => {
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    expect(screen.getAllByRole('img', { name: /Photo \d of 5/ })).toHaveLength(3)
    expect(screen.getByText('+2')).toBeInTheDocument()
  })

  it('does not show +N for three photos or fewer', () => {
    renderWithI18n(<RouteCard route={byId('r-no-budget')} />)
    expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument()
  })

  it('truncates the story and toggles more and less', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    const more = screen.getByRole('button', { name: 'more' })
    expect(more).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(/before noon\./)).not.toBeInTheDocument()
    await user.click(more)
    expect(screen.getByText(/before noon\./)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'less' })).toHaveAttribute('aria-expanded', 'true')
    await user.click(screen.getByRole('button', { name: 'less' }))
    expect(screen.queryByText(/before noon\./)).not.toBeInTheDocument()
  })

  it('shows the budget summary and toggles the expanded block via Show all', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} moreSlot={<p>Details</p>} />)
    expect(within(screen.getByText('Trip budget').closest('section')!).getByText(/per person/)).toBeInTheDocument()
    const toggle = screen.getByRole('button', { name: 'Show all' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById(toggle.getAttribute('aria-controls')!)).toBeInTheDocument()
    expect(screen.queryByText('Details')).not.toBeInTheDocument()
    await user.click(toggle)
    expect(screen.getAllByRole('button', { name: 'Collapse' })[0]).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Details')).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Collapse' })[0])
    expect(screen.queryByText('Details')).not.toBeInTheDocument()
  })

  it('starts expanded with defaultOpen', () => {
    renderWithI18n(<RouteCard route={byId('r-full')} defaultOpen />)
    expect(screen.getAllByRole('button', { name: 'Collapse' })[0]).toHaveAttribute('aria-expanded', 'true')
  })

  it('renders a custom map slot instead of the placeholder', () => {
    renderWithI18n(<RouteCard route={byId('r-full')} mapSlot={<div>Custom map</div>} />)
    expect(screen.getByText('Custom map')).toBeInTheDocument()
  })

  it('stub actions update counters locally without network calls', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const route = byId('r-full')
    renderWithI18n(<RouteCard route={route} />)
    expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent?.includes(`Followed ${route.followersCount}`) === true)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Follow route' }))
    expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent?.includes(`Followed ${route.followersCount + 1}`) === true)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Following' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Like' }))
    expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent?.includes(`Likes ${route.likesCount + 1}`) === true)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent?.includes(`Saved ${route.savesCount + 1}`) === true)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Share' }))
    expect(screen.getByRole('button', { name: 'View all comments (12)' })).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  })

  it('hides the comments link when there are no comments', () => {
    renderWithI18n(<RouteCard route={byId('r-no-comments')} />)
    expect(screen.queryByText(/View all comments/)).not.toBeInTheDocument()
  })
})

describe('RouteCard edge cases', () => {
  it('shows no budget block but still a toggle when budget is null and there are stops', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-no-budget')} moreSlot={<p>Details</p>} />)
    expect(screen.queryByText('Trip budget')).not.toBeInTheDocument()
    expect(screen.queryByText('Details')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    expect(screen.getByText('Details')).toBeInTheDocument()
  })

  it('shows no toggle when there is nothing to expand', () => {
    renderWithI18n(<RouteCard route={{ ...byId('r-no-budget'), stops: [], comments: [], commentsCount: 0 }} />)
    expect(screen.queryByRole('button', { name: 'Show all' })).not.toBeInTheDocument()
  })

  it('keeps the expanded block empty and hidden while collapsed', () => {
    const { container } = renderWithI18n(<RouteCard route={byId('r-full')} moreSlot={<p>Details</p>} />)
    const more = document.getElementById(screen.getByRole('button', { name: 'Show all' }).getAttribute('aria-controls')!)
    expect(container).toContainElement(more)
    expect(more).toHaveAttribute('hidden')
    expect(more).toBeEmptyDOMElement()
  })

  it('expands and collapses again over several clicks', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} moreSlot={<p>Details</p>} />)
    for (let i = 0; i < 2; i++) {
      await user.click(screen.getByRole('button', { name: 'Show all' }))
      expect(screen.getByText('Details')).toBeInTheDocument()
      await user.click(screen.getAllByRole('button', { name: 'Collapse' })[0])
      expect(screen.queryByText('Details')).not.toBeInTheDocument()
    }
  })

  it('toggles the expanded block from the keyboard', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} moreSlot={<p>Details</p>} />)
    const toggle = screen.getByRole('button', { name: 'Show all' })
    toggle.focus()
    await user.keyboard('{Enter}')
    expect(screen.getByText('Details')).toBeInTheDocument()
    await user.keyboard(' ')
    expect(screen.queryByText('Details')).not.toBeInTheDocument()
  })

  it('defaultOpen without budget shows moreSlot and a collapse control', () => {
    renderWithI18n(<RouteCard route={byId('r-no-budget')} defaultOpen moreSlot={<p>Details</p>} />)
    expect(screen.getByText('Details')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Collapse' }).length).toBeGreaterThan(0)
  })

  it('renders no gallery items when the route has no photos', () => {
    renderWithI18n(<RouteCard route={{ ...byId('r-full'), photos: [] }} />)
    expect(screen.queryByRole('button', { name: /Open photo/ })).not.toBeInTheDocument()
    expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument()
  })

  it('renders no story block for an empty story string', () => {
    renderWithI18n(<RouteCard route={{ ...byId('r-full'), story: '' }} />)
    expect(screen.queryByRole('button', { name: 'more' })).not.toBeInTheDocument()
    expect(screen.queryByText("Author's story")).not.toBeInTheDocument()
  })

  it('expands only the card whose toggle was clicked when two cards are on the page', async () => {
    const user = userEvent.setup()
    renderWithI18n(
      <>
        <RouteCard route={byId('r-full')} moreSlot={<p>First details</p>} />
        <RouteCard route={byId('r-last')} moreSlot={<p>Second details</p>} />
      </>,
    )
    const [, second] = screen.getAllByRole('button', { name: 'Show all' })
    await user.click(second)
    expect(screen.getByText('Second details')).toBeInTheDocument()
    expect(screen.queryByText('First details')).not.toBeInTheDocument()
  })

  it('points aria-controls at the expanded block of its own card when two cards are on the page', async () => {
    const user = userEvent.setup()
    renderWithI18n(
      <>
        <RouteCard route={byId('r-full')} moreSlot={<p>First details</p>} />
        <RouteCard route={byId('r-last')} moreSlot={<p>Second details</p>} />
      </>,
    )
    const [, second] = screen.getAllByRole('button', { name: 'Show all' })
    await user.click(second)
    const controlled = document.getElementById(second.getAttribute('aria-controls')!)
    expect(controlled).toContainElement(screen.getByText('Second details'))
  })
})

describe('RouteCardSkeleton', () => {
  it('renders without crashing', () => {
    const { container } = renderWithI18n(<RouteCardSkeleton />)
    expect(container.firstChild).not.toBeNull()
  })
})
