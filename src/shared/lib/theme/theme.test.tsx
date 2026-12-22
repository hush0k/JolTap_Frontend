import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyTheme, getTheme, getThemeChoice, setTheme, setThemeChoice, useTheme } from './theme'

const mockSystemDark = (dark: boolean) => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: dark && query.includes('dark'), media: query }))
}

describe('theme', () => {
  beforeEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('follows the system preference when nothing is saved', () => {
    mockSystemDark(true)
    expect(getTheme()).toBe('dark')
    mockSystemDark(false)
    expect(getTheme()).toBe('light')
  })

  it('prefers the saved choice over the system preference', () => {
    mockSystemDark(true)
    localStorage.setItem('theme', 'light')
    expect(getTheme()).toBe('light')
  })

  it('ignores an invalid saved value', () => {
    mockSystemDark(false)
    localStorage.setItem('theme', 'purple')
    expect(getTheme()).toBe('light')
  })

  it('setTheme saves the choice and sets data-theme on the root', () => {
    setTheme('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('applyTheme applies the current theme at startup', () => {
    mockSystemDark(true)
    applyTheme()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('still applies the choice when storage is unavailable', () => {
    mockSystemDark(false)
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    expect(() => setTheme('dark')).not.toThrow()
    expect(document.documentElement.dataset.theme).toBe('dark')
    setItem.mockRestore()
  })

  it('falls back to the system preference when storage cannot be read', () => {
    mockSystemDark(true)
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError')
    })
    expect(getTheme()).toBe('dark')
    getItem.mockRestore()
  })

  it('useTheme updates when the theme changes', () => {
    mockSystemDark(false)
    const { result } = renderHook(() => useTheme())
    expect(result.current[0]).toBe('light')
    act(() => result.current[1]('dark'))
    expect(result.current[0]).toBe('dark')
  })

  it('useTheme follows system preference changes when nothing is saved', () => {
    let matches = false
    const listeners = new Set<() => void>()
    vi.stubGlobal('matchMedia', () => ({
      get matches() {
        return matches
      },
      addEventListener: (_: string, cb: () => void) => listeners.add(cb),
      removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
    }))
    const { result, unmount } = renderHook(() => useTheme())
    expect(result.current[0]).toBe('light')
    act(() => {
      matches = true
      listeners.forEach((cb) => cb())
    })
    expect(result.current[0]).toBe('dark')
    unmount()
    expect(listeners.size).toBe(0)
  })

  it('useTheme follows changes made in another tab (storage event)', () => {
    mockSystemDark(false)
    const { result } = renderHook(() => useTheme())
    act(() => {
      localStorage.setItem('theme', 'dark')
      window.dispatchEvent(new StorageEvent('storage', { key: 'theme', newValue: 'dark' }))
    })
    expect(result.current[0]).toBe('dark')
  })

  it('"system" drops the saved choice so the OS preference decides again', () => {
    mockSystemDark(true)
    setTheme('light')
    expect(getThemeChoice()).toBe('light')
    setThemeChoice('system')
    expect(getThemeChoice()).toBe('system')
    expect(localStorage.getItem('theme')).toBeNull()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
