import { describe, expect, it } from 'vitest'
import { controlStateClasses, switchTrackClasses } from './controlState'

describe('controlStateClasses', () => {
  it('always includes focus ring and transition', () => {
    for (const s of ['default', 'error', 'disabled'] as const) {
      const result = controlStateClasses(s)
      expect(result).toContain('peer-focus-visible:outline-focus-ring')
      expect(result).toContain('transition-[box-shadow,transform,scale]')
      expect(result).toContain('motion-reduce:transition-none')
    }
  })

  it('default has strong border and hover/active halo with scale', () => {
    const result = controlStateClasses('default')
    expect(result).toContain('border-border-strong')
    expect(result).toContain('group-hover:shadow-[0_0_0_8px_var(--color-surface-soft)]')
    expect(result).toContain('group-active:shadow-[0_0_0_10px_var(--color-active-bg)]')
    expect(result).toContain('group-active:scale-[.92]')
  })

  it('error uses the danger border and keeps the halo', () => {
    const result = controlStateClasses('error')
    expect(result).toContain('border-danger')
    expect(result).not.toContain('border-border-strong')
    expect(result).toContain('group-active:scale-[.92]')
  })

  it('disabled has muted colors and no halo or scale', () => {
    const result = controlStateClasses('disabled')
    expect(result).toContain('border-hairline')
    expect(result).toContain('bg-disabled-bg')
    expect(result).not.toContain('group-hover:')
    expect(result).not.toContain('group-active:')
  })

  it.each(['default', 'error', 'disabled'] as const)('has no hardcoded hex colors in %s state', (state) => {
    expect(controlStateClasses(state)).not.toMatch(/#[0-9a-f]{3,6}/i)
  })
})

describe('switchTrackClasses', () => {
  it('enabled: strong border on surface-soft, primary when checked, halo and scale', () => {
    const result = switchTrackClasses(false)
    expect(result).toContain('border-border-strong')
    expect(result).toContain('bg-surface-soft')
    expect(result).toContain('peer-checked:bg-primary')
    expect(result).toContain('group-hover:shadow-[0_0_0_8px_var(--color-surface-soft)]')
    expect(result).toContain('group-active:scale-[.92]')
    expect(result).toContain('peer-focus-visible:outline-focus-ring')
  })

  it('disabled: muted colors, no halo or scale', () => {
    const result = switchTrackClasses(true)
    expect(result).toContain('border-hairline')
    expect(result).toContain('bg-disabled-bg')
    expect(result).not.toContain('group-hover:')
    expect(result).not.toContain('group-active:')
    expect(result).not.toContain('peer-checked:')
  })

  it.each([false, true])('has no hex colors (disabled=%s)', (d) => {
    expect(switchTrackClasses(d)).not.toMatch(/#[0-9a-f]{3,6}/i)
  })
})
