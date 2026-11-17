import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePostsFeed } from '@/entities/post'
import { useRoutesFeed } from '@/entities/route'
import { interleaveFeed } from '../lib/interleaveFeed'
import { createSeededRng, hashString } from '../lib/seededRng'
import { useFeedParams } from '../model/useFeedParams'
import { ActiveFiltersBar } from './ActiveFiltersBar'
import { FeedFilters } from './FeedFilters'
import { FeedList } from './FeedList'
import { FeedTabs } from './FeedTabs'

export function Feed() {
  const { t } = useTranslation('feed')
  const { tab, filters, setTab, setFilters } = useFeedParams()
  const query = usePostsFeed({ tab, filters, keepPreviousOnFilterChange: true })

  const routesQuery = useRoutesFeed()
  // One seed per session keeps the route placement stable while scrolling and between re-renders
  const [sessionSeed] = useState(() => Math.random().toString(36).slice(2))

  const requestKey = `${tab}|${filters.join(',')}`
  const posts = useMemo(() => query.data?.pages.flatMap((page) => page.content) ?? [], [query.data])
  const routes = useMemo(() => routesQuery.data?.pages.flatMap((page) => page.content) ?? [], [routesQuery.data])
  const routesComplete = routesQuery.isError || (!routesQuery.isPending && !routesQuery.hasNextPage)
  const settled = !query.isPending && !query.isPlaceholderData
  // Seed from the key of the data on screen: while placeholder data is shown the layout must not reshuffle
  const [displayedKey, setDisplayedKey] = useState(requestKey)
  if (settled && displayedKey !== requestKey) setDisplayedKey(requestKey)
  const { items, needsMoreRoutes } = useMemo(
    () =>
      interleaveFeed(posts, routes, {
        rng: createSeededRng(hashString(`${sessionSeed}|${displayedKey}`)),
        routesComplete,
      }),
    [posts, routes, routesComplete, sessionSeed, displayedKey],
  )

  // The list was cut at a route slot: load more routes to fill it
  const { hasNextPage: hasMoreRoutes, isFetchingNextPage: fetchingRoutes, fetchNextPage: fetchMoreRoutes } = routesQuery
  useEffect(() => {
    if (needsMoreRoutes && hasMoreRoutes && !fetchingRoutes) void fetchMoreRoutes()
  }, [needsMoreRoutes, hasMoreRoutes, fetchingRoutes, fetchMoreRoutes])

  const count = posts.length

  // Announce the result only after the user changed the tab or filters, once the data settled
  const [initialKey] = useState(requestKey)
  const live = settled && requestKey !== initialKey

  return (
    <section className="flex flex-col gap-3">
      <FeedTabs tab={tab} onTabChange={setTab} trailing={<FeedFilters filters={filters} onChange={setFilters} />} />
      <div className="flex flex-col gap-4 px-4 md:px-0">
        <ActiveFiltersBar filters={filters} onReset={() => setFilters([])} />
        <FeedList
          items={items}
          isPending={query.isPending}
          isError={query.isError}
          isRefreshing={query.isPlaceholderData}
          hasNextPage={query.hasNextPage}
          isFetchingNextPage={query.isFetchingNextPage}
          onRetry={() => void query.refetch()}
          onLoadMore={() => void query.fetchNextPage()}
        />
      </div>
      <p role="status" className="sr-only">
        {live ? t('feed.resultsLive', { count }) : ''}
      </p>
    </section>
  )
}
