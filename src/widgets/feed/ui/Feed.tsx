import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { usePost, usePostsFeed } from '@/entities/post'
import { useRoute, useRoutesFeed } from '@/entities/route'
import { parseSharedParams } from '@/features/share-content'
import { interleaveFeed } from '../lib/interleaveFeed'
import { pinFeedItem } from '../lib/pinFeedItem'
import { shufflePages } from '../lib/shufflePages'
import { createSeededRng, hashString } from '../lib/seededRng'
import { useFeedParams } from '../model/useFeedParams'
import { ActiveFiltersBar } from './ActiveFiltersBar'
import { FeedFilters } from './FeedFilters'
import { FeedList } from './FeedList'
import { FeedTabs } from './FeedTabs'
import type { FeedItem } from '../model/types'

type FeedProps = {
  // Shown right under the tabs, e.g. the background upload strip
  notice?: ReactNode
}

export function Feed({ notice }: FeedProps) {
  const { t } = useTranslation('feed')
  const { tab, filters, setTab, setFilters } = useFeedParams()
  const query = usePostsFeed({ tab, filters, keepPreviousOnFilterChange: true })

  const routesQuery = useRoutesFeed()
  // One seed per session keeps the route placement stable while scrolling and between re-renders
  const [sessionSeed] = useState(() => Math.random().toString(36).slice(2))

  const requestKey = `${tab}|${filters.join(',')}`
  const routesComplete = routesQuery.isError || (!routesQuery.isPending && !routesQuery.hasNextPage)
  const settled = !query.isPending && !query.isPlaceholderData
  // Seed from the key of the data on screen: while placeholder data is shown the layout must not reshuffle
  const [displayedKey, setDisplayedKey] = useState(requestKey)
  if (settled && displayedKey !== requestKey) setDisplayedKey(requestKey)
  // Posts and routes are mixed anew on every visit; what is loaded keeps its order while scrolling
  const seed = `${sessionSeed}|${displayedKey}`
  const posts = useMemo(() => shufflePages(query.data?.pages.map((page) => page.content) ?? [], seed), [query.data, seed])
  const routes = useMemo(() => shufflePages(routesQuery.data?.pages.map((page) => page.content) ?? [], seed), [routesQuery.data, seed])
  const { items, needsMoreRoutes } = useMemo(
    () => interleaveFeed(posts, routes, { rng: createSeededRng(hashString(seed)), routesComplete }),
    [posts, routes, routesComplete, seed],
  )

  // The list was cut at a route slot: load more routes to fill it
  const { hasNextPage: hasMoreRoutes, isFetchingNextPage: fetchingRoutes, fetchNextPage: fetchMoreRoutes } = routesQuery
  useEffect(() => {
    if (needsMoreRoutes && hasMoreRoutes && !fetchingRoutes) void fetchMoreRoutes()
  }, [needsMoreRoutes, hasMoreRoutes, fetchingRoutes, fetchMoreRoutes])

  // A shared link (?post=<id> or ?route=<id>) shows that publication first, the usual feed follows
  const [searchParams] = useSearchParams()
  const shared = parseSharedParams(searchParams)
  const sharedPost = usePost(shared?.kind === 'post' ? shared.id : undefined)
  const sharedRoute = useRoute(shared?.kind === 'route' ? shared.id : undefined)
  const sharedLoading = shared?.kind === 'post' ? sharedPost.isPending : shared?.kind === 'route' ? sharedRoute.isPending : false
  const pinned: FeedItem | null =
    shared?.kind === 'post' && sharedPost.data
      ? { type: 'post', key: `post:${sharedPost.data.id}`, post: sharedPost.data }
      : shared?.kind === 'route' && sharedRoute.data
        ? { type: 'route', key: `route:${sharedRoute.data.id}`, route: sharedRoute.data }
        : null
  const shownItems = pinFeedItem(items, pinned)

  const count = posts.length

  // Announce the result only after the user changed the tab or filters, once the data settled
  const [initialKey] = useState(requestKey)
  const live = settled && requestKey !== initialKey

  return (
    <section className="flex flex-col gap-3">
      <FeedTabs tab={tab} onTabChange={setTab} trailing={<FeedFilters filters={filters} onChange={setFilters} />} />
      {notice}
      <div className="flex flex-col gap-4">
        <ActiveFiltersBar filters={filters} onReset={() => setFilters([])} />
        <FeedList
          items={shownItems}
          isPending={query.isPending || sharedLoading}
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
