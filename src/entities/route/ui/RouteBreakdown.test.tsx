import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithI18n } from '@/shared/lib/testing'
import { routeFixtures } from '../api/fixtures'
import { formatMoney as formatMoneyRaw } from '../lib/formatRoute'
import { routeLocales } from '../locales'
import type { RouteBudget } from '../model/types'
import { RouteBreakdown } from './RouteBreakdown'

const budget = routeFixtures.find((r) => r.id === 'r-full')!.budget as RouteBudget
const render = (b: RouteBudget = budget) => renderWithI18n(<RouteBreakdown budget={b} />, { route: routeLocales.en })

// Testing Library normalizes node text (NBSP -> space), so normalize the query too
const formatMoney = (amount: number, currency: string) => formatMoneyRaw(amount, currency).replace(/\s/g, ' ')

const categoryButton = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) })

describe('RouteBreakdown', () => {
  it('shows people and total in a description list', () => {
    render()
    const people = screen.getByText('People').closest('div')!
    expect(within(people).getByText(String(budget.people))).toBeInTheDocument()
    expect(screen.getAllByText(formatMoney(budget.total, budget.currency)).length).toBeGreaterThan(0)
  })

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

  it('keeps every category accordion closed by default with hidden panels', () => {
    render()
    for (const c of budget.categories) {
      const button = categoryButton(c.name)
      expect(button).toHaveAttribute('aria-expanded', 'false')
      const panel = document.getElementById(button.getAttribute('aria-controls')!)!
      expect(panel).not.toBeVisible()
    }
  })

  it('opens one category without opening the others', async () => {
    const user = userEvent.setup()
    render()
    const [first, second] = budget.categories
    await user.click(categoryButton(first.name))
    expect(categoryButton(first.name)).toHaveAttribute('aria-expanded', 'true')
    expect(categoryButton(second.name)).toHaveAttribute('aria-expanded', 'false')
    const panel = document.getElementById(categoryButton(first.name).getAttribute('aria-controls')!)!
    expect(panel).toBeVisible()
    expect(within(panel).getByText(first.items[0].title)).toBeInTheDocument()
  })

  it('shows the category sum in the accordion header', () => {
    render()
    for (const c of budget.categories) {
      const sum = c.items.reduce((acc, item) => acc + item.amount, 0)
      expect(categoryButton(c.name)).toHaveTextContent(formatMoney(sum, budget.currency))
    }
  })

  it('shows item kind, lines, calc, author rating and external links once opened', async () => {
    const user = userEvent.setup()
    render()
    const withLinks = budget.categories.find((c) => c.items.some((i) => i.links.length > 0))
    const item = withLinks?.items.find((i) => i.links.length > 0)
    if (!withLinks || !item) throw new Error('fixture has no item with links')
    await user.click(categoryButton(withLinks.name))
    const panel = document.getElementById(categoryButton(withLinks.name).getAttribute('aria-controls')!)!

    expect(within(panel).getByText(item.title)).toBeInTheDocument()
    for (const line of item.lines) expect(within(panel).getByText(line)).toBeInTheDocument()
    if (item.rating !== null) {
      expect(within(panel).getByLabelText(`Author's rating: ${item.rating} of 5`)).toBeInTheDocument()
    }
    for (const link of item.links) {
      const a = within(panel).getByRole('link', { name: link.title })
      expect(a).toHaveAttribute('href', link.url)
      expect(a).toHaveAttribute('target', '_blank')
      expect(a).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('shows the total again at the bottom', () => {
    render()
    const totals = screen.getAllByText(formatMoney(budget.total, budget.currency))
    expect(totals.length).toBeGreaterThanOrEqual(2)
  })
})
