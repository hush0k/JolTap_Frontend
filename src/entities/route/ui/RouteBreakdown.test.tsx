import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithI18n } from '@/shared/lib/testing'
import { routeFixtures } from '../api/fixtures'
import { formatMoney as formatMoneyRaw } from '../lib/formatRoute'
import { routeLocales } from '../locales'
import type { RouteBudget, RouteExpenseKind } from '../model/types'
import { RouteBreakdown } from './RouteBreakdown'

const budget = routeFixtures.find((r) => r.id === 'r-full')!.budget as RouteBudget
const render = (b: RouteBudget = budget) => renderWithI18n(<RouteBreakdown budget={b} />, { route: routeLocales.en })

// Testing Library normalizes node text (NBSP -> space), so normalize the query too
const formatMoney = (amount: number, currency: string) => formatMoneyRaw(amount, currency).replace(/\s/g, ' ')

describe('RouteBreakdown', () => {
  it('exposes the share bar as an image with a readable label', () => {
    render()
    const label = screen.getByRole('img', { name: /^Budget shares: / })
    for (const c of budget.categories) {
      expect(label).toHaveAccessibleName(new RegExp(`${c.name} ${c.pct}%`))
    }
  })

  it('lists every category with its share', () => {
    render()
    for (const c of budget.categories) {
      expect(screen.getAllByText(`${c.pct}%`).length).toBeGreaterThan(0)
    }
  })

  it('shows every category open with its sum and items', () => {
    render()
    for (const c of budget.categories) {
      const section = within(screen.getByRole('region', { name: c.name }))
      const sum = c.items.reduce((acc, item) => acc + item.amount, 0)
      expect(section.getAllByText(formatMoney(sum, budget.currency))[0]).toBeVisible()
      expect(section.getByText(c.items[0].title)).toBeVisible()
    }
  })

  it('shows item kind, lines, rating and external links without a click', () => {
    render()
    const withLinks = budget.categories.find((c) => c.items.some((i) => i.links.length > 0))
    const item = withLinks?.items.find((i) => i.links.length > 0)
    if (!withLinks || !item) throw new Error('fixture has no item with links')
    const section = within(screen.getByRole('region', { name: withLinks.name }))
    for (const line of item.lines) expect(section.getByText(line)).toBeInTheDocument()
    if (item.rating !== null) {
      expect(section.getByLabelText(`Author's rating: ${item.rating} of 5`)).toBeInTheDocument()
    }
    for (const link of item.links) {
      const a = section.getByRole('link', { name: link.title })
      expect(a).toHaveAttribute('href', link.url)
      expect(a).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('collapses and expands a category from its header', async () => {
    const user = userEvent.setup()
    render()
    const c = budget.categories[0]
    const section = within(screen.getByRole('region', { name: c.name }))
    const toggle = section.getByRole('button')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(section.queryByText(c.items[0].title)).not.toBeVisible()
    await user.click(toggle)
    expect(section.getByText(c.items[0].title)).toBeVisible()
  })

  it('shows the total again at the bottom', () => {
    render()
    const totals = screen.getAllByText(formatMoney(budget.total, budget.currency))
    expect(totals.length).toBeGreaterThanOrEqual(2)
  })

  it('does not crash on an unknown expense kind from the server', () => {
    const item = budget.categories[0].items[0]
    const odd: RouteBudget = {
      ...budget,
      categories: [{ id: 'unknown', name: 'Other', pct: 100, items: [{ ...item, title: 'odd-item', expenseKind: 'CAR' as RouteExpenseKind }] }],
    }
    render(odd)
    expect(screen.getByText('odd-item')).toBeInTheDocument()
  })
})
