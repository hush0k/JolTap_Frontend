import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { FEED_CATEGORIES, FEED_TABS } from '@/entities/post'
import type { FeedCategory, FeedTab } from '@/entities/post'

const DEFAULT_TAB: FeedTab = 'for-you'

// Feed state lives in the URL: ?tab=nearby&filters=lakes,hikes
export function useFeedParams() {
  const [params, setParams] = useSearchParams()

  const rawTab = params.get('tab')
  const tab = FEED_TABS.find((value) => value === rawTab) ?? DEFAULT_TAB

  const rawFilters = params.get('filters')
  const filtersKey = rawFilters ?? ''
  const filters = FEED_CATEGORIES.filter((category) => filtersKey.split(',').includes(category))

  const setTab = useCallback(
    (next: FeedTab) => {
      setParams(
        (prev) => {
          const draft = new URLSearchParams(prev)
          if (next === DEFAULT_TAB) draft.delete('tab')
          else draft.set('tab', next)
          return draft
        },
        { replace: true },
      )
    },
    [setParams],
  )

  const setFilters = useCallback(
    (next: readonly FeedCategory[]) => {
      setParams(
        (prev) => {
          const draft = new URLSearchParams(prev)
          if (next.length === 0) draft.delete('filters')
          else draft.set('filters', FEED_CATEGORIES.filter((c) => next.includes(c)).join(','))
          return draft
        },
        { replace: true },
      )
    },
    [setParams],
  )

  return { tab, filters, setTab, setFilters }
}
