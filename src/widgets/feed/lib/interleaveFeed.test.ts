import { describe, expect, it } from 'vitest'
import type { PostDto } from '@/entities/post'
import type { RouteSummaryDto } from '@/entities/route'
import { interleaveFeed as interleave } from './interleaveFeed'
import { createSeededRng } from './seededRng'

const makePosts = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}` }) as PostDto)
const makeRoutes = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `r${i}` }) as RouteSummaryDto)
const keys = (items: { key: string }[]) => items.map((i) => i.key)
const interleaveFeed = (...args: Parameters<typeof interleave>) => interleave(...args).items
const opts = (seed = 1, routesComplete = true) => ({ rng: createSeededRng(seed), routesComplete })

describe('interleaveFeed', () => {
  it('puts 2-4 posts between routes', () => {
    const items = interleaveFeed(makePosts(40), makeRoutes(20), opts(5))
    const types = items.map((i) => i.type)
    let run = 0
    let routeCount = 0
    types.forEach((type, idx) => {
      if (type === 'post') run++
      else {
        routeCount++
        expect(run).toBeGreaterThanOrEqual(2)
        expect(run).toBeLessThanOrEqual(4)
        run = 0
      }
      if (idx === types.length - 1) expect(run).toBeLessThanOrEqual(4)
    })
    expect(routeCount).toBeGreaterThan(0)
  })

  it('keeps the prefix stable when more posts and routes load', () => {
    const before = interleaveFeed(makePosts(10), makeRoutes(5), opts(9, false))
    const after = interleaveFeed(makePosts(20), makeRoutes(8), opts(9, false))
    expect(keys(after).slice(0, before.length)).toEqual(keys(before))
  })

  it('removes duplicate ids', () => {
    const posts = [...makePosts(6), ...makePosts(6)]
    const routes = [...makeRoutes(3), ...makeRoutes(3)]
    const k = keys(interleaveFeed(posts, routes, opts()))
    expect(new Set(k).size).toBe(k.length)
    expect(k.filter((x) => x.startsWith('post:'))).toHaveLength(6)
  })

  it('cuts the list at a route slot while routes may still load', () => {
    const items = interleaveFeed(makePosts(20), [], opts(3, false))
    expect(items.length).toBeGreaterThanOrEqual(2)
    expect(items.length).toBeLessThanOrEqual(4)
    expect(items.every((i) => i.type === 'post')).toBe(true)
  })

  it('shows only posts when routes are complete or failed', () => {
    const items = interleaveFeed(makePosts(12), [], opts(3, true))
    expect(items).toHaveLength(12)
    expect(items.every((i) => i.type === 'post')).toBe(true)
  })

  it('does not add a trailing route after the last post', () => {
    const items = interleaveFeed(makePosts(2), makeRoutes(3), { rng: () => 0, routesComplete: true })
    expect(items.at(-1)?.type).toBe('post')
  })

  it('keeps every gap within 2-4 posts for many seeds', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const types = interleaveFeed(makePosts(60), makeRoutes(30), opts(seed)).map((i) => i.type)
      let run = 0
      types.forEach((type) => {
        if (type === 'post') {
          run++
          return
        }
        expect(run, `seed ${seed}`).toBeGreaterThanOrEqual(2)
        expect(run, `seed ${seed}`).toBeLessThanOrEqual(4)
        run = 0
      })
    }
  })

  it('places routes at the minimum and maximum gap with the extreme rng values', () => {
    const minGap = interleaveFeed(makePosts(6), makeRoutes(5), { rng: () => 0, routesComplete: true })
    expect(keys(minGap).slice(0, 3)).toEqual(['post:p0', 'post:p1', 'route:r0'])
    const maxGap = interleaveFeed(makePosts(8), makeRoutes(5), { rng: () => 0.999, routesComplete: true })
    expect(keys(maxGap).slice(0, 5)).toEqual(['post:p0', 'post:p1', 'post:p2', 'post:p3', 'route:r0'])
  })

  it('produces a different placement for a different seed', () => {
    const a = keys(interleaveFeed(makePosts(40), makeRoutes(20), opts(1)))
    const b = keys(interleaveFeed(makePosts(40), makeRoutes(20), opts(2)))
    expect(a).not.toEqual(b)
  })

  it('repeats the same full order for the same seed and data', () => {
    const first = keys(interleaveFeed(makePosts(30), makeRoutes(10), opts(11)))
    const second = keys(interleaveFeed(makePosts(30), makeRoutes(10), opts(11)))
    expect(second).toEqual(first)
  })

  it('returns nothing when there are no posts, even with routes loaded', () => {
    expect(interleaveFeed([], makeRoutes(5), opts(4, true))).toEqual([])
    expect(interleaveFeed([], makeRoutes(5), opts(4, false))).toEqual([])
  })

  it('shows a prefix of the final order while routes may still load', () => {
    const final = keys(interleaveFeed(makePosts(30), makeRoutes(10), opts(6, true)))
    const cut = keys(interleaveFeed(makePosts(30), makeRoutes(4), opts(6, false)))
    expect(cut.length).toBeLessThan(final.length)
    expect(final.slice(0, cut.length)).toEqual(cut)
  })

  it('stops before a route slot when routes are still loading and posts run out early', () => {
    const items = interleaveFeed(makePosts(1), makeRoutes(5), opts(8, false))
    expect(keys(items)).toEqual(['post:p0'])
  })

  it('signals that more routes are needed only when cut at an empty route slot', () => {
    expect(interleave(makePosts(20), [], opts(3, false)).needsMoreRoutes).toBe(true)
    expect(interleave(makePosts(20), [], opts(3, true)).needsMoreRoutes).toBe(false)
  })

  it('does not signal when posts end before a route slot or there are no posts', () => {
    expect(interleave(makePosts(1), makeRoutes(5), opts(8, false)).needsMoreRoutes).toBe(false)
    expect(interleave([], makeRoutes(5), opts(4, false)).needsMoreRoutes).toBe(false)
    expect(interleave(makePosts(8), makeRoutes(5), opts(4, false)).needsMoreRoutes).toBe(false)
  })
})
