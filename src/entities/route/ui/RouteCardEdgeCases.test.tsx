import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ReactElement } from 'react'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { routeFixtures } from '../api/fixtures'
import { routeLocales } from '../locales'
import type { RouteSummaryDto } from '../model/types'
import { RouteCard } from './RouteCard'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { route: routeLocales.en })
const byId = (id: string) => routeFixtures.find((r) => r.id === id)!
const withRoute = (patch: Partial<RouteSummaryDto>): RouteSummaryDto => ({ ...byId('r-full'), ...patch })

afterEach(() => {
  vi.restoreAllMocks()
})

describe('RouteCard edge cases', () => {
  it('gives each of two cards its own expanded block and toggle id', async () => {
    const user = userEvent.setup()
    renderWithI18n(
      <>
        <RouteCard route={byId('r-full')} />
        <RouteCard route={byId('r-two-stops')} />
      </>,
    )
    const [first, second] = screen.getAllByRole('article')
    await user.click(within(first).getByRole('button', { name: 'Show all' }))
    const firstToggle = within(first).getAllByRole('button', { name: 'Collapse' })[0]
    const secondToggle = within(second).getByRole('button', { name: 'Show all' })
    expect(firstToggle.getAttribute('aria-controls')).not.toBe(secondToggle.getAttribute('aria-controls'))
    expect(secondToggle).toHaveAttribute('aria-expanded', 'false')
    expect(document.querySelectorAll('[id]').length).toBe(new Set(Array.from(document.querySelectorAll('[id]'), (el) => el.id)).size)
  })

  it('shows a toggle when budget is null but the route has stops', () => {
    renderWithI18n(<RouteCard route={withRoute({ budget: null, stops: byId('r-two-stops').stops })} />)
    expect(screen.getByRole('button', { name: 'Show all' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Trip budget' })).not.toBeInTheDocument()
  })

  it('shows a toggle when budget is null but the route has comments only', () => {
    renderWithI18n(<RouteCard route={withRoute({ budget: null, stops: [], commentsCount: 2, comments: [] })} />)
    expect(screen.getByRole('button', { name: 'Show all' })).toBeInTheDocument()
  })

  it('shows no toggle when budget is null, no stops and no comments', () => {
    renderWithI18n(<RouteCard route={withRoute({ budget: null, stops: [], commentsCount: 0, comments: [] })} />)
    expect(screen.queryByRole('button', { name: 'Show all' })).not.toBeInTheDocument()
  })

  it('a route with zero comments shows no comments link even when expanded', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-no-comments')} />)
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    expect(screen.queryByRole('button', { name: /comments/i })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Collapse' }).length).toBeGreaterThan(0)
  })

  it('a route with two stops shows its points without a list toggle', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-two-stops')} />)
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    expect(screen.getByRole('heading', { name: 'Route points · 2' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Show all \d+ stops?/ })).not.toBeInTheDocument()
  })

  it('a route with seven stops collapses to three and expands to seven', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-seven-stops')} />)
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    const points = screen.getByRole('heading', { name: 'Route points · 7' }).closest('section')!
    expect(within(points).getAllByRole('listitem')).toHaveLength(3)
    await user.click(within(points).getByRole('button', { name: 'Show all 7 stops' }))
    expect(within(points).getAllByRole('listitem')).toHaveLength(7)
  })

  it('zoom buttons stop at the top and bottom levels once expanded', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    const zoomIn = screen.getByRole('button', { name: 'Zoom in' })
    const zoomOut = screen.getByRole('button', { name: 'Zoom out' })
    expect(zoomOut).toBeDisabled()
    await user.click(zoomIn)
    await user.click(zoomIn)
    expect(zoomIn).toBeDisabled()
    expect(zoomOut).toBeEnabled()
    await user.click(zoomOut)
    await user.click(zoomOut)
    expect(zoomOut).toBeDisabled()
  })

  it('zoom controls are disabled while collapsed', () => {
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled()
  })

  it('returns focus to the gallery photo after closing the lightbox with Escape', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    const photo = screen.getAllByRole('button', { name: /^Open photo 1 of/ })[0]
    await user.click(photo)
    expect(screen.getByRole('dialog')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(photo).toHaveFocus()
  })

  it('makes no network requests while expanding, rating, opening comments and gallery', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'open')
    renderWithI18n(<RouteCard route={byId('r-full')} />)
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    await user.click(screen.getByRole('radio', { name: '4 of 5' }))
    await user.click(screen.getByRole('button', { name: /View all comments/ }))
    await user.click(screen.getAllByRole('button', { name: /^Open photo 1 of/ })[0])
    await user.keyboard('{Escape}')
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(xhrSpy).not.toHaveBeenCalled()
  })

  it('keeps the chosen rating after collapse and re-expand', async () => {
    const user = userEvent.setup()
    renderWithI18n(<RouteCard route={byId('r-no-rating')} />)
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    await user.click(screen.getByRole('radio', { name: '4 of 5' }))
    await user.click(screen.getAllByRole('button', { name: 'Collapse' })[0])
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    expect(screen.getByRole('radio', { name: '4 of 5' })).toBeChecked()
  })
})
