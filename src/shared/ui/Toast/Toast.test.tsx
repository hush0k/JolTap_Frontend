import { act, fireEvent, render, screen } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { commonLocales } from '@/shared/config'
import { Toast } from './Toast'

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const renderUi = (ui: React.ReactElement) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the kind title followed by the message', () => {
    renderUi(<Toast kind="ok" message="Profile saved" onClose={() => {}} />)
    expect(screen.getByRole('status')).toHaveTextContent('Done. Profile saved')
  })

  it.each([
    ['ok', 'Done.'],
    ['info', 'Tip.'],
    ['undo', 'Deleted.'],
    ['bad', 'Error.'],
  ] as const)('uses the "%s" kind title "%s"', (kind, title) => {
    renderUi(<Toast kind={kind} message="Something" onClose={() => {}} />)
    expect(screen.getByText(title)).toBeInTheDocument()
  })

  it('is announced as an alert for the bad kind and as status otherwise', () => {
    const { unmount } = renderUi(<Toast kind="bad" message="Failed" onClose={() => {}} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Failed')
    unmount()
    renderUi(<Toast kind="info" message="Tip" onClose={() => {}} />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('calls onClose when the close button is clicked', async () => {
    const onClose = vi.fn()
    renderUi(<Toast message="Saved" onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { name: 'Close notification' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('shows an Undo action for the undo kind and calls onAction then onClose', async () => {
    const calls: string[] = []
    const onAction = vi.fn(() => calls.push('action'))
    const onClose = vi.fn(() => calls.push('close'))
    renderUi(<Toast kind="undo" message="Trip removed" onAction={onAction} onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(calls).toEqual(['action', 'close'])
  })

  it('uses a custom action label when given', async () => {
    const onAction = vi.fn()
    renderUi(<Toast message="Message sent" actionLabel="Retry" onAction={onAction} onClose={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onAction).toHaveBeenCalledTimes(1)
  })

  it('shows no action button without onAction', () => {
    renderUi(<Toast kind="undo" message="Trip removed" onClose={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument()
  })

  it('auto-hides an ok toast after 4 seconds, not before', () => {
    const onClose = vi.fn()
    renderUi(<Toast kind="ok" message="Saved" onClose={onClose} />)
    act(() => vi.advanceTimersByTime(3999))
    expect(onClose).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('keeps bad and undo toasts for 6 seconds', () => {
    const onBad = vi.fn()
    const { unmount } = renderUi(<Toast kind="bad" message="Failed" onClose={onBad} />)
    act(() => vi.advanceTimersByTime(4000))
    expect(onBad).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(2000))
    expect(onBad).toHaveBeenCalledTimes(1)
    unmount()

    const onUndo = vi.fn()
    renderUi(<Toast kind="undo" message="Removed" onClose={onUndo} />)
    act(() => vi.advanceTimersByTime(5999))
    expect(onUndo).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))
    expect(onUndo).toHaveBeenCalledTimes(1)
  })

  it('uses a custom duration when given', () => {
    const onClose = vi.fn()
    renderUi(<Toast kind="ok" message="Saved" duration={1000} onClose={onClose} />)
    act(() => vi.advanceTimersByTime(1000))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose again after the auto-hide fired', () => {
    const onClose = vi.fn()
    renderUi(<Toast kind="ok" message="Saved" duration={500} onClose={onClose} />)
    act(() => vi.advanceTimersByTime(5000))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not restart the timer when the parent passes a new onClose', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderUi(<Toast kind="ok" message="Saved" onClose={first} />)
    act(() => vi.advanceTimersByTime(3000))
    rerender(
      <I18nextProvider i18n={i18n}>
        <Toast kind="ok" message="Saved" onClose={second} />
      </I18nextProvider>,
    )
    act(() => vi.advanceTimersByTime(999))
    expect(second).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))
    expect(second).toHaveBeenCalledTimes(1)
    expect(first).not.toHaveBeenCalled()
  })

  it('cancels the auto-hide timer when unmounted early', () => {
    const onClose = vi.fn()
    const { unmount } = renderUi(<Toast kind="ok" message="Saved" onClose={onClose} />)
    act(() => vi.advanceTimersByTime(2000))
    unmount()
    act(() => vi.advanceTimersByTime(10000))
    expect(onClose).not.toHaveBeenCalled()
  })
})
