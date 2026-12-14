import { describe, expect, it } from 'vitest'
import { worldDots } from './worldDots'

describe('worldDots', () => {
  it('marks only the cells of the visited countries', () => {
    const visited = worldDots(['KZ']).filter((d) => d.visited)

    expect(visited.length).toBeGreaterThan(0)
    expect(worldDots([]).some((d) => d.visited)).toBe(false)
  })

  it('ignores countries the map does not know', () => {
    expect(worldDots(['XX']).some((d) => d.visited)).toBe(false)
  })
})
