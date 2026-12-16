import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AUTOSAVE_DELAY, useAutosave } from './useAutosave'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

const setup = (save: (v: string) => Promise<void>) =>
  renderHook(
    ({ value }) =>
      useAutosave({ value, enabled: true, isEmpty: (v) => v === '', toKey: (v) => v, save }),
    { initialProps: { value: '' } },
  )

it('saves after the value is quiet for the delay, and only once per change', async () => {
  const save = vi.fn().mockResolvedValue(undefined)
  const { rerender } = setup(save)

  rerender({ value: 'a' })
  await act(() => vi.advanceTimersByTimeAsync(AUTOSAVE_DELAY - 1))
  expect(save).not.toHaveBeenCalled()

  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(save).toHaveBeenCalledExactlyOnceWith('a')

  rerender({ value: 'a' })
  await act(() => vi.advanceTimersByTimeAsync(AUTOSAVE_DELAY))
  expect(save).toHaveBeenCalledTimes(1)
})

it('does not save an empty form', async () => {
  const save = vi.fn().mockResolvedValue(undefined)
  setup(save)
  await act(() => vi.advanceTimersByTimeAsync(AUTOSAVE_DELAY * 2))
  expect(save).not.toHaveBeenCalled()
})
