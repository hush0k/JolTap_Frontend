import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { saveSeenRoute } from './seenRoutes'
import type { RouteBudget, RouteSummaryDto } from './types'

// A card counts as seen once half of it, or half of the screen, is filled by it
export function useRecordSeenRoute(ref: RefObject<HTMLElement | null>, route: RouteSummaryDto, budget: RouteBudget | null, enabled: boolean) {
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!enabled || seen || !element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        const screen = entry.rootBounds?.height ?? window.innerHeight
        if (entry.isIntersecting && (entry.intersectionRatio >= 0.5 || entry.intersectionRect.height >= screen / 2)) setSeen(true)
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5] },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, enabled, seen])

  useEffect(() => {
    if (enabled && seen) saveSeenRoute({ ...route, budget })
  }, [route, budget, enabled, seen])
}
