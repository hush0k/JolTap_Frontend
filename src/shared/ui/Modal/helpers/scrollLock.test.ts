import { afterEach, describe, expect, it } from 'vitest'
import { acquireScrollLock, releaseScrollLock } from './scrollLock'

const opened: symbol[] = []
const open = () => {
  const id = Symbol('test')
  opened.push(id)
  acquireScrollLock(id)
  return id
}

afterEach(() => {
  // the holder set is module-level state: drain it so tests stay independent
  opened.splice(0).forEach(releaseScrollLock)
  document.body.style.overflow = ''
})

describe('scrollLock', () => {
  it('ignores releasing an unknown or already released holder', () => {
    const a = open()
    releaseScrollLock(Symbol('unknown'))
    releaseScrollLock(a)
    releaseScrollLock(a)
    expect(document.body.style.overflow).toBe('')
  })

  it('locks body scroll on the first overlay and unlocks after the last one', () => {
    document.body.style.overflow = 'auto'
    const a = open()
    const b = open()
    expect(document.body.style.overflow).toBe('hidden')
    releaseScrollLock(b)
    expect(document.body.style.overflow).toBe('hidden')
    releaseScrollLock(a)
    expect(document.body.style.overflow).toBe('auto')
  })
})
