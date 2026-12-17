import { useCallback, useEffect, useRef, useState } from 'react'
import { useDebounce } from './useDebounce'

export const AUTOSAVE_DELAY = 10_000

export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error'

type AutosaveOptions<T> = {
  value: T
  // false stops saving, e.g. while the form is being published
  enabled: boolean
  // Nothing worth saving yet (an empty form is not sent)
  isEmpty: (value: T) => boolean
  // What counts as a change: equal keys are not saved twice
  toKey: (value: T) => string
  save: (value: T) => Promise<void>
  // The value is already on the server (a resumed draft)
  savedInitially?: boolean
  delay?: number
}

// Saves `value` once it has not changed for `delay` ms and differs from the last saved state.
// `run` puts other requests of the same draft (publishing) in the same queue, so they never overlap a save.
export function useAutosave<T>({
  value,
  enabled,
  isEmpty,
  toKey,
  save,
  savedInitially = false,
  delay = AUTOSAVE_DELAY,
}: AutosaveOptions<T>) {
  const [status, setStatus] = useState<AutosaveStatus>('idle')
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const lastKey = useRef<string | null>(savedInitially ? toKey(value) : null)
  const debounced = useDebounce(value, delay)

  const run = useCallback(<R>(job: () => Promise<R>): Promise<R> => {
    const next = queue.current.then(job, job)
    queue.current = next.catch(() => undefined)
    return next
  }, [])

  const latest = useRef({ isEmpty, toKey, save })
  useEffect(() => {
    latest.current = { isEmpty, toKey, save }
  })

  useEffect(() => {
    const { isEmpty: empty, toKey: key, save: send } = latest.current
    if (!enabled || empty(debounced)) return
    const current = key(debounced)
    if (current === lastKey.current) return
    setStatus('saving')
    run(() => send(debounced)).then(
      () => {
        lastKey.current = current
        setStatus('saved')
      },
      () => setStatus('error'),
    )
  }, [debounced, enabled, run])

  // The state the publish request has just sent is saved too
  const markSaved = useCallback((current: T) => {
    lastKey.current = latest.current.toKey(current)
  }, [])

  return { status, run, markSaved }
}
