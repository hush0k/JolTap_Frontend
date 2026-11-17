import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useIsDesktop } from './useIsDesktop'

type Listener = () => void

// Minimal matchMedia double: the test flips `matches` and fires the change listeners
const stubMatchMedia = (initial: boolean) => {
  let matches = initial
  const listeners = new Set<Listener>()
  const mql = {
    get matches() {
      return matches
    },
    media: '(min-width: 768px)',
    addEventListener: (_: string, cb: Listener) => listeners.add(cb),
    removeEventListener: (_: string, cb: Listener) => listeners.delete(cb),
  }
  vi.stubGlobal('matchMedia', vi.fn(() => mql))
  return {
    set(next: boolean) {
      matches = next
      listeners.forEach((cb) => cb())
    },
  }
}

describe('useIsDesktop', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('is false (mobile) when matchMedia is not available', () => {
    vi.stubGlobal('matchMedia', undefined)
    const { result } = renderHook(() => useIsDesktop())
    expect(result.current).toBe(false)
  })

  it('reports the current media query state', () => {
    stubMatchMedia(true)
    const { result } = renderHook(() => useIsDesktop())
    expect(result.current).toBe(true)
  })

  it('updates when the viewport crosses the breakpoint', () => {
    const media = stubMatchMedia(false)
    const { result } = renderHook(() => useIsDesktop())
    expect(result.current).toBe(false)
    act(() => media.set(true))
    expect(result.current).toBe(true)
    act(() => media.set(false))
    expect(result.current).toBe(false)
  })
})
