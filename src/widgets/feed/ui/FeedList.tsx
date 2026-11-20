import { useTranslation } from 'react-i18next'
import { Compass } from 'lucide-react'
import { PostCard, PostCardSkeleton } from '@/entities/post'
import { RouteCard } from '@/entities/route'
import { LikeButton } from '@/features/like-post'
import { SaveButton } from '@/features/save-post'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { useInfiniteSentinel } from '../lib/useInfiniteSentinel'
import type { FeedItem } from '../model/types'

type FeedListProps = {
  items: readonly FeedItem[]
  isPending: boolean
  isError: boolean
  isRefreshing: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onRetry: () => void
  onLoadMore: () => void
}

export function FeedList({
  items,
  isPending,
  isError,
  isRefreshing,
  hasNextPage,
  isFetchingNextPage,
  onRetry,
  onLoadMore,
}: FeedListProps) {
  const { t } = useTranslation('feed')
  const sentinel = useInfiniteSentinel<HTMLDivElement>({
    // After a failed load auto-loading stops; the Load more button stays as a manual retry
    enabled: hasNextPage && !isFetchingNextPage && !isError,
    onReach: onLoadMore,
    resetKey: items.length,
  })

  if (isPending) {
    return (
      <div className="flex flex-col gap-1 overflow-hidden rounded-md shadow-raised [&>*]:rounded-none [&>*]:shadow-none">
        <PostCardSkeleton />
        <PostCardSkeleton />
        <PostCardSkeleton />
      </div>
    )
  }

  if (isError && items.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert className="w-full" title={t('feed.error')} text={t('feed.errorText')} />
        <Button variant="outline" onClick={onRetry}>
          {t('feed.retry')}
        </Button>
      </div>
    )
  }

  if (items.length === 0) {
    return <EmptyState icon={Compass} title={t('feed.emptyTitle')} text={t('feed.emptyText')} />
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        aria-busy={isRefreshing}
        className={`flex flex-col gap-1 overflow-hidden rounded-md shadow-raised transition-opacity motion-reduce:transition-none [&>*]:rounded-none [&>*]:shadow-none ${isRefreshing ? 'opacity-60' : ''}`}
      >
        {items.map((item) => {
          if (item.type === 'route') return <RouteCard key={item.key} route={item.route} />
          const { post } = item
          return (
            <PostCard
              key={item.key}
              post={post}
              likeSlot={<LikeButton postId={post.id} liked={post.likedByMe} likesCount={post.likesCount} />}
              saveSlot={<SaveButton postId={post.id} saved={post.savedByMe} />}
            />
          )
        })}
      </div>

      {hasNextPage && (
        <div ref={sentinel} className="flex justify-center">
          <Button variant="outline" loading={isFetchingNextPage} onClick={onLoadMore}>
            {t('feed.loadMore')}
          </Button>
        </div>
      )}

      {isError && items.length > 0 && (
        <Alert title={t('feed.error')} text={t('feed.errorText')} />
      )}

      {!hasNextPage && <p className="py-6 text-center text-body-sm text-ink-muted">{t('feed.end')}</p>}
    </div>
  )
}
