import { describe, expect, it } from 'vitest'
import { projectPoints } from './projectPoints'

const box = { width: 360, height: 250, padding: 40 }

describe('projectPoints', () => {
  it('returns an empty list for no points', () => {
    expect(projectPoints([], box)).toEqual([])
  })

  it('puts a single point in the center', () => {
    expect(projectPoints([{ id: 'a', lat: 43, lng: 76 }], box)).toEqual([{ id: 'a', x: 180, y: 125 }])
  })

  it('puts identical coordinates in the center without NaN', () => {
    const result = projectPoints(
      [
        { id: 'a', lat: 43, lng: 76 },
        { id: 'b', lat: 43, lng: 76 },
      ],
      box,
    )
    for (const p of result) {
      expect(p.x).toBe(180)
      expect(p.y).toBe(125)
    }
  })

  it('keeps every point inside the padded box and keeps order and ids', () => {
    const result = projectPoints(
      [
        { id: 'a', lat: 43.2, lng: 76.9 },
        { id: 'b', lat: 43.6, lng: 78.1 },
        { id: 'c', lat: 44.1, lng: 77.0 },
      ],
      box,
    )
    expect(result.map((p) => p.id)).toEqual(['a', 'b', 'c'])
    for (const p of result) {
      expect(p.x).toBeGreaterThanOrEqual(box.padding - 0.001)
      expect(p.x).toBeLessThanOrEqual(box.width - box.padding + 0.001)
      expect(p.y).toBeGreaterThanOrEqual(box.padding - 0.001)
      expect(p.y).toBeLessThanOrEqual(box.height - box.padding + 0.001)
    }
  })

  it('draws north up and east right', () => {
    const [sw, ne] = projectPoints(
      [
        { id: 'sw', lat: 43, lng: 76 },
        { id: 'ne', lat: 44, lng: 77 },
      ],
      box,
    )
    expect(ne.x).toBeGreaterThan(sw.x)
    expect(ne.y).toBeLessThan(sw.y)
  })

  it('centers a purely horizontal route vertically', () => {
    const result = projectPoints(
      [
        { id: 'a', lat: 43, lng: 76 },
        { id: 'b', lat: 43, lng: 77 },
      ],
      box,
    )
    expect(result[0].y).toBe(125)
    expect(result[1].y).toBe(125)
    expect(result[0].x).toBeCloseTo(40)
    expect(result[1].x).toBeCloseTo(320)
  })
})

describe('projectPoints extra cases', () => {
  it('centers horizontally when all points share a longitude', () => {
    const result = projectPoints(
      [
        { id: 'a', lat: 43, lng: 76 },
        { id: 'b', lat: 44, lng: 76 },
      ],
      box,
    )
    expect(result[0].x).toBe(180)
    expect(result[1].x).toBe(180)
    expect(result[1].y).toBeLessThan(result[0].y)
  })

  it('returns a new array of the same length for many points', () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ id: `p${i}`, lat: 43 + i * 0.01, lng: 76 + i * 0.02 }))
    const result = projectPoints(many, box)
    expect(result).toHaveLength(20)
    expect(result.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true)
  })
})
