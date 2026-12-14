import { describe, expect, it } from 'vitest'
import { pathToStops } from './routePath'

describe('pathToStops', () => {
  it('marks the first and last point and accumulates the distance', () => {
    const stops = pathToStops('r', [{ lat: 43, lng: 77 }, { lat: 43, lng: 78 }, { lat: 43, lng: 79 }])
    expect(stops.map((s) => s.type)).toEqual(['start', 'sight', 'finish'])
    expect(stops[0].km).toBe(0)
    expect(stops[2].km).toBeGreaterThan(stops[1].km)
  })
  it('has no stops without a path', () => {
    expect(pathToStops('r', null)).toEqual([])
  })
})
