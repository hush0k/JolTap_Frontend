import { useEffect, useRef } from 'react'

type Options = {
  enabled: boolean
  onReach: () => void
  // Changes when a load finishes (e.g. the item count); re-arms the sentinel even if `enabled` never visibly flipped
  resetKey?: unknown
  rootMargin?: string
}

// Calls onReach when the returned ref element nears the viewport; silent while disabled
export function useInfiniteSentinel<T extends Element>({ enabled, onReach, resetKey, rootMargin = '400px' }: Options) {
  const ref = useRef<T | null>(null)
  const callback = useRef(onReach)
  // Blocks repeated calls before React commits the state change caused by the first one;
  // reset only when `enabled` or `resetKey` changes (i.e. when a load finishes), not on every render
  const fired = useRef(false)
  useEffect(() => {
    callback.current = onReach
  })

  useEffect(() => {
    fired.current = false
    const node = ref.current
    if (!enabled || !node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (fired.current || !entries.some((entry) => entry.isIntersecting)) return
        fired.current = true
        callback.current()
      },
      { rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled, resetKey, rootMargin])

  return ref
}
