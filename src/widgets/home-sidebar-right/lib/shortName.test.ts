import { describe, expect, it } from 'vitest'
import { shortName } from './shortName'

describe('shortName', () => {
  it('abbreviates the last name to an initial', () => {
    expect(shortName('Данияр Сейтказин')).toBe('Данияр С.')
  })

  it('keeps a single word unchanged', () => {
    expect(shortName('nomad_dan')).toBe('nomad_dan')
  })
})
