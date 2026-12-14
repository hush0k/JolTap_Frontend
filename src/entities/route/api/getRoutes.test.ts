import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { env } from '@/shared/config'
import { server } from '@/shared/api/mocks/server'
import { formatRouteDates } from '../lib/formatRoute'
import { routeFixtures } from './fixtures'
import { routeHandlers } from './mocks'
import { getRouteBudget, getRoutes } from './getRoutes'

beforeEach(() => {
  server.use(...routeHandlers)
})

describe('getRoutes', () => {
  it('returns the first page of 5 by default', async () => {
    const page = await getRoutes()

    expect(page.content.map((r) => r.id)).toEqual(routeFixtures.slice(0, 5).map((r) => r.id))
    expect(page.page).toBe(0)
    expect(page.size).toBe(5)
    expect(page.totalElements).toBe(9)
    expect(page.totalPages).toBe(2)
  })

  it('returns the remaining routes on the last page', async () => {
    const page = await getRoutes({ page: 1, size: 5 })

    expect(page.content.map((r) => r.id)).toEqual(routeFixtures.slice(5).map((r) => r.id))
  })

  it('returns an empty page beyond the end', async () => {
    const page = await getRoutes({ page: 5, size: 5 })

    expect(page.content).toEqual([])
  })

  it('respects a custom page size and recomputes the page count', async () => {
    const page = await getRoutes({ page: 1, size: 3 })

    expect(page.size).toBe(3)
    expect(page.totalPages).toBe(3)
    expect(page.content.map((r) => r.id)).toEqual(routeFixtures.slice(3, 6).map((r) => r.id))
  })

  it('returns all routes in one page when the size covers the whole list', async () => {
    const page = await getRoutes({ page: 0, size: 9 })

    expect(page.totalPages).toBe(1)
    expect(page.content).toHaveLength(9)
  })

  it('sends zero-based page and size as query params', async () => {
    const seen: string[] = []
    server.use(
      http.get(`${env.apiRootUrl}/routes`, ({ request }) => {
        seen.push(new URL(request.url).search)
        return HttpResponse.json({ content: [], page: 2, size: 4, totalElements: 0, totalPages: 0 })
      }),
    )

    await getRoutes({ page: 2, size: 4 })

    expect(seen).toEqual(['?page=2&size=4&sort=createdAt,desc'])
  })

  it('rejects when the server responds with an error', async () => {
    server.use(http.get(`${env.apiRootUrl}/routes`, () => HttpResponse.json({ message: 'boom' }, { status: 500 })))

    await expect(getRoutes()).rejects.toMatchObject({ response: { status: 500 } })
  })

  it('rejects when the network is unavailable', async () => {
    server.use(http.get(`${env.apiRootUrl}/routes`, () => HttpResponse.error()))

    await expect(getRoutes()).rejects.toThrow()
  })
})

describe('lazy budget', () => {
  const names = { lodging: 'L', transport: 'T', food: 'F', tickets: 'K', other: 'O' }

  it('does not request expenses for the list, only for getRouteBudget', async () => {
    const seen: string[] = []
    server.use(http.get(`${env.apiRootUrl}/routes/:id/:part`, ({ params }) => {
      seen.push(String(params.part))
      return HttpResponse.json([])
    }))

    const page = await getRoutes({ size: 1 })
    expect(page.content[0]).toMatchObject({ budget: null, budgetDeferred: true })
    expect(seen).toEqual(['media'])

    await getRouteBudget('r1', 2, names)
    expect(seen.slice(1).sort()).toEqual(['apartments', 'foods', 'others', 'tickets', 'transportations'])
  })

  it('builds the budget from the expense lists', async () => {
    const full = routeFixtures.find((r) => r.budget)!
    const budget = await getRouteBudget(full.id, full.participants, names)

    expect(budget?.total).toBe(full.budget!.total)
  })
})

describe('route fixtures', () => {
  it('cover the required edge cases', () => {
    expect(routeFixtures).toHaveLength(9)
    expect(routeFixtures.some((r) => r.budget === null)).toBe(true)
    expect(routeFixtures.some((r) => r.rating === null)).toBe(true)
    expect(routeFixtures.some((r) => r.stops.length === 2)).toBe(true)
    expect(routeFixtures.some((r) => r.stops.length === 7)).toBe(true)
    expect(routeFixtures.some((r) => r.commentsCount === 0 && r.comments.length === 0)).toBe(true)
    expect(new Set(routeFixtures.map((r) => r.id)).size).toBe(9)
  })

  it('have stops that start at the start point, end at the finish, and grow in distance', () => {
    for (const route of routeFixtures) {
      expect(route.stops[0].type, route.id).toBe('start')
      expect(route.stops[route.stops.length - 1].type, route.id).toBe('finish')
      const km = route.stops.map((s) => s.km)
      expect([...km].sort((a, b) => a - b), route.id).toEqual(km)
    }
  })

  it('have dates that can be formatted, or no dates at all', () => {
    for (const route of routeFixtures) {
      if (route.dates === null) continue
      expect(formatRouteDates(route.dates.start, route.dates.end, 'ru'), route.id).not.toBe('')
      expect(route.dates.start <= route.dates.end, route.id).toBe(true)
    }
  })

  it('show more comments than are embedded when commentsCount is larger', () => {
    const more = routeFixtures.find((r) => r.commentsCount > r.comments.length)
    expect(more).toBeDefined()
  })
})
