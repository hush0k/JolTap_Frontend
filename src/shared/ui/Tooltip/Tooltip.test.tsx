import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Tooltip } from './Tooltip'

// The bubble is always in the DOM; visibility is toggled by opacity classes
const isShown = () => screen.getByRole('tooltip', { hidden: true }).classList.contains('opacity-100')
const trigger = () => screen.getByRole('button', { name: 'Info' })

const renderTooltip = () =>
  render(
    <Tooltip text="Hint text">
      <button type="button">Info</button>
    </Tooltip>,
  )

describe('Tooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders the text in a tooltip role element, hidden by default', () => {
    renderTooltip()
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveTextContent('Hint text')
    expect(isShown()).toBe(false)
  })

  it('shows after a 300ms hover delay, not before', () => {
    renderTooltip()
    fireEvent.mouseEnter(trigger())
    act(() => vi.advanceTimersByTime(299))
    expect(isShown()).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(isShown()).toBe(true)
  })

  it('hides as soon as the pointer leaves', () => {
    renderTooltip()
    fireEvent.mouseEnter(trigger())
    act(() => vi.advanceTimersByTime(300))
    expect(isShown()).toBe(true)
    fireEvent.mouseLeave(trigger())
    expect(isShown()).toBe(false)
  })

  it('does not show if the pointer leaves before the delay ends', () => {
    renderTooltip()
    fireEvent.mouseEnter(trigger())
    act(() => vi.advanceTimersByTime(100))
    fireEvent.mouseLeave(trigger())
    act(() => vi.advanceTimersByTime(1000))
    expect(isShown()).toBe(false)
  })

  it('shows immediately on keyboard focus, without the hover delay', () => {
    renderTooltip()
    act(() => trigger().focus())
    expect(isShown()).toBe(true)
  })

  it('hides when focus leaves the trigger', () => {
    renderTooltip()
    act(() => trigger().focus())
    expect(isShown()).toBe(true)
    act(() => trigger().blur())
    expect(isShown()).toBe(false)
  })

  it('closes on Escape and keeps focus on the trigger', () => {
    renderTooltip()
    act(() => trigger().focus())
    expect(isShown()).toBe(true)
    fireEvent.keyDown(trigger(), { key: 'Escape' })
    expect(isShown()).toBe(false)
    expect(trigger()).toHaveFocus()
  })

  it('stays open on other keys', () => {
    renderTooltip()
    act(() => trigger().focus())
    fireEvent.keyDown(trigger(), { key: 'Enter' })
    expect(isShown()).toBe(true)
  })

  it('does not expose the hidden bubble to assistive tech, only the visible one', () => {
    renderTooltip()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    act(() => trigger().focus())
    expect(screen.getByRole('tooltip')).toHaveTextContent('Hint text')
  })

  it('links the hint to the trigger as its accessible description', () => {
    renderTooltip()
    expect(trigger()).toHaveAccessibleDescription('Hint text')
  })
})
