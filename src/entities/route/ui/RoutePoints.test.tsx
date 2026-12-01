import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithI18n } from '@/shared/lib/testing'
import { routeLocales } from '../locales'
import type { RouteStop } from '../model/types'
import { RoutePoints } from './RoutePoints'

const makeStops = (n: number): RouteStop[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `s${i + 1}`,
    name: `Stop ${i + 1}`,
    type: 'viewpoint',
    note: null,
    lat: 43,
    lng: 77,
    km: i * 10,
    time: null,
  }))

const render = (stops: RouteStop[]) =>
  renderWithI18n(<RoutePoints stops={stops} distanceKm={120} />, { route: routeLocales.en })

describe('RoutePoints', () => {
  it('renders nothing for zero stops', () => {
    const { container } = render([])
    expect(container).toBeEmptyDOMElement()
  })

  it('shows all two stops without a toggle', () => {
    render(makeStops(2))
    expect(screen.getByRole('heading', { name: 'Route points' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows exactly three stops without a toggle', () => {
    render(makeStops(3))
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('collapses four stops to three and offers Show all 4 stops', async () => {
    const user = userEvent.setup()
    render(makeStops(4))
    const list = screen.getByRole('list')
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
    expect(screen.queryByText('Stop 4')).not.toBeInTheDocument()

    const toggle = screen.getByRole('button', { name: 'Show all 4 stops' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(within(list).getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getByText('Stop 4')).toBeInTheDocument()

    const collapse = screen.getByRole('button', { name: 'Collapse list' })
    expect(collapse).toHaveAttribute('aria-expanded', 'true')
    await user.click(collapse)
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
  })

  it('shows all seven stops after expanding and numbers them in order', async () => {
    const user = userEvent.setup()
    render(makeStops(7))
    await user.click(screen.getByRole('button', { name: 'Show all 7 stops' }))
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(7)
    expect(within(items[6]).getByText('Stop 7')).toBeInTheDocument()
  })

  it('shows the one-way distance and per-stop km and type', () => {
    render(makeStops(3))
    expect(screen.getByText('3 stops · 120 km')).toBeInTheDocument()
    expect(screen.getByText('Viewpoint')).toBeInTheDocument()
    expect(screen.getByText('Start')).toBeInTheDocument()
    expect(screen.getByText('Finish')).toBeInTheDocument()
    expect(screen.getByText('10 km')).toBeInTheDocument()
  })
})
