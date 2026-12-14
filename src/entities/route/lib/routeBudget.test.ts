import { describe, expect, it } from 'vitest'
import { toBudget } from './routeBudget'
import type { RouteParts } from '../model/types'

const names = { lodging: 'Lodging', transport: 'Transport', food: 'Food', tickets: 'Tickets', other: 'Other' }
const base = { routeId: 'r', website: null, phoneNumber: null, description: null }
const empty: RouteParts = { media: [], apartments: [], foods: [], transportations: [], tickets: [], others: [] }

describe('toBudget', () => {
  it('is null without expenses', () => {
    expect(toBudget(empty, 2, names)).toBeNull()
  })

  it('sums the main currency, splits by category and keeps only http links', () => {
    const budget = toBudget(
      {
        ...empty,
        apartments: [{ ...base, id: 'a', name: 'Inn', price: 30_000, currency: 'KZT', website: 'inn.kz', accommodationType: 'HOSTEL', mealPlan: null, numberOfNights: 2, numberOfGuests: 2 }],
        tickets: [
          { ...base, id: 't', name: 'Park', price: 5_000, currency: 'KZT', quantity: 2, totalPrice: 10_000, website: 'javascript:alert(1)' },
          { ...base, id: 'u', name: 'Abroad', price: 99, currency: 'USD', quantity: 1, totalPrice: 99 },
        ],
      },
      2,
      names,
    )
    expect(budget).toMatchObject({ total: 40_000, perPerson: 20_000, currency: 'KZT', people: 2 })
    expect(budget?.categories.map((c) => [c.id, c.pct])).toEqual([['lodging', 75], ['tickets', 25]])
    expect(budget?.categories[0].items[0]).toMatchObject({ expenseKind: 'hostel', links: [{ url: 'https://inn.kz/' }] })
    expect(budget?.categories[1].items[0]).toMatchObject({ amount: 10_000, calc: '2 x 5000', links: [] })
  })
})
