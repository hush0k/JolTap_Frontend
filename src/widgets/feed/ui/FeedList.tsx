import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Compass } from 'lucide-react'
import { PostCard, PostCardSkeleton } from '@/entities/post'
import { RouteCard } from '@/entities/route'
import { Comments } from '@/features/comments'
import { LikeButton } from '@/features/like-post'
import { PostMenu } from '@/features/manage-post'
import { RouteMenu } from '@/features/manage-route'
import { RateRoute } from '@/features/rate-route'
import { SaveButton } from '@/features/save-post'
import { ShareButton } from '@/features/share-content'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { useInfiniteSentinel } from '../lib/useInfiniteSentinel'
import type { FeedItem } from '../model/types'

// Start loading the next page when the user reaches this many items before the end of the loaded list
const PREFETCH_OFFSET = 5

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
  const navigate = useNavigate()
  const openAuthor = (id: string) => () => void navigate(`/users/${encodeURIComponent(id)}`)
  const sentinel = useInfiniteSentinel<HTMLDivElement>({
    // After a failed load auto-loading stops; the Load more button stays as a manual retry
    enabled: hasNextPage && !isFetchingNextPage && !isError,
    onReach: onLoadMore,
    resetKey: items.length,
    rootMargin: '0px',
  })
  const triggerIndex = Math.max(0, items.length - PREFETCH_OFFSET)

  const renderItem = (item: FeedItem) => {
    if (item.type === 'route') {
      const { route } = item
      return (
        <RouteCard
          key={item.key}
          route={route}
          onAuthorClick={openAuthor(route.author.id)}
          shareSlot={<ShareButton kind="route" id={route.id} className="rounded-pill text-ink-muted" />}
          menuSlot={<RouteMenu routeId={route.id} authorId={route.author.id} story={route.story} />}
          renderRating={(value) => <RateRoute routeId={route.id} value={value} />}
          renderComments={(c) => <Comments target={{ kind: 'route', id: route.id }} ownerId={route.author.id} {...c} />}
        />
      )
    }
    const { post } = item
    return (
      <PostCard
        key={item.key}
        post={post}
        onAuthorClick={openAuthor(post.author.id)}
        likeSlot={<LikeButton postId={post.id} liked={post.likedByMe} likesCount={post.likesCount} />}
        saveSlot={<SaveButton postId={post.id} saved={post.savedByMe} />}
        actions={<ShareButton kind="post" id={post.id} />}
        moreSlot={<PostMenu postId={post.id} authorId={post.author.id} text={post.text} />}
        renderComments={(c) => (
          <Comments target={{ kind: 'post', id: post.id }} ownerId={post.author.id} className="mx-4 mb-2 mt-1" {...c} />
        )}
      />
    )
  }

  if (isPending) {
    return (
      <div className="flex flex-col gap-1 overflow-hidden md:rounded-md [&>*]:rounded-none">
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
        className={`flex flex-col gap-1 overflow-hidden md:rounded-md transition-opacity motion-reduce:transition-none [&>*]:rounded-none ${isRefreshing ? 'opacity-60' : ''}`}
      >
        {items.map((item, index) => {
          const card = renderItem(item)
          if (index !== triggerIndex) return card
          return (
            <div key={item.key} ref={sentinel} className="[&>*]:rounded-none">
              {card}
            </div>
          )
        })}
      </div>

      {hasNextPage && (
        <div className="flex justify-center">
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
