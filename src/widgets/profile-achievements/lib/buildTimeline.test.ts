import { describe, expect, it } from 'vitest'
import { buildTimeline } from './buildTimeline'

describe('buildTimeline', () => {
  it('merges achievements and events, newest first', () => {
    const items = buildTimeline(
      [{ id: 'a', name: 'A', description: null, exp: 200, level: 1, image: null, achievedAt: '2026-09-01T00:00:00Z' }],
      [
        { id: 'r', type: 'rating', date: '2026-10-01T00:00:00Z', title: 'R', text: 't', points: 150 },
        { id: 'k', type: 'rank', date: '2026-06-01T00:00:00Z', title: 'K', text: 't', points: null },
      ],
    )

    expect(items.map((i) => i.kind)).toEqual(['rating', 'achievement', 'rank'])
  })
})
