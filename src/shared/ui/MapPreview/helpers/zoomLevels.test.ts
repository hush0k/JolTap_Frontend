import { describe, expect, it } from 'vitest'
import { MAP_ZOOM_LEVELS } from './zoomLevels'

describe('MAP_ZOOM_LEVELS', () => {
  it('starts at 1 and grows strictly', () => {
    expect(MAP_ZOOM_LEVELS[0]).toBe(1)
    for (let i = 1; i < MAP_ZOOM_LEVELS.length; i++) {
      expect(MAP_ZOOM_LEVELS[i]).toBeGreaterThan(MAP_ZOOM_LEVELS[i - 1])
    }
  })
})
