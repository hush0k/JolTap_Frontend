import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePostsFeed } from '@/entities/post'
import { useFeedParams } from '../model/useFeedParams'
import { ActiveFiltersBar } from './ActiveFiltersBar'
import { FeedFilters } from './FeedFilters'
import { FeedList } from './FeedList'
import { FeedTabs } from './FeedTabs'

export function Feed() {
  const { t } = useTranslation('feed')
  const { tab, filters, setTab, setFilters } = useFeedParams()
  const query = usePostsFeed({ tab, filters, keepPreviousOnFilterChange: true })

  const posts = query.data?.pages.flatMap((page) => page.content) ?? []
  const settled = !query.isPending && !query.isPlaceholderData
  const count = posts.length

  // Announce the result only after the user changed the tab or filters, once the data settled
  const requestKey = `${tab}|${filters.join(',')}`
  const [initialKey] = useState(requestKey)
  const live = settled && requestKey !== initialKey

  return (
    <section className="flex flex-col gap-3">
      <FeedTabs tab={tab} onTabChange={setTab} trailing={<FeedFilters filters={filters} onChange={setFilters} />} />
      <div className="flex flex-col gap-4 px-4 md:px-0">
        <ActiveFiltersBar filters={filters} onReset={() => setFilters([])} />
        <FeedList
          posts={posts}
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
