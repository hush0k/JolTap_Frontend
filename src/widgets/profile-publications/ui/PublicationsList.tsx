import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { PostCard } from '@/entities/post'
import { RouteCard } from '@/entities/route'
import { Comments } from '@/features/comments'
import { LikeButton } from '@/features/like-post'
import { PostMenu } from '@/features/manage-post'
import { RouteMenu } from '@/features/manage-route'
import { ShareButton } from '@/features/share-content'
import { RateRoute } from '@/features/rate-route'
import { SaveButton } from '@/features/save-post'
import { useProfilePublications } from '../model/useProfilePublications'

type PublicationsListProps = {
  // Key of the item to scroll to
  focusKey: string
  onBack: () => void
  // Owner of the publications; the signed-in user when omitted
  userId?: string
}

// Opened from a tile: the user's posts and routes as full cards, scrolled to the chosen one
export function ProfilePublicationsList({ focusKey, onBack, userId }: PublicationsListProps) {
  const { t } = useTranslation('profilePublications')
  const { user, items, isPending } = useProfilePublications(userId)

  useEffect(() => {
    if (!isPending) document.getElementById(focusKey)?.scrollIntoView({ block: 'start' })
  }, [isPending, focusKey])

  return (
    <div className="flex flex-col gap-3">
      <header className="sticky top-14 z-10 flex items-center gap-4 rounded-none bg-card lg:rounded-lg px-4 py-3 lg:top-18">
        <button
          type="button"
          onClick={onBack}
          aria-label={t('profilePublications.back')}
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-focus-ring"
        >
          <ArrowLeft aria-hidden size={22} />
        </button>
        <div className="flex flex-col">
          <h1 className="text-section-title text-ink">{t('profilePublications.title')}</h1>
          {user && <span className="text-body-sm text-ink-muted">@{user.username}</span>}
        </div>
      </header>
      {items.map((item) => (
        <div key={item.key} id={item.key} className="scroll-mt-36">
          {item.type === 'route' ? (
            <RouteCard
              route={item.route}
              shareSlot={<ShareButton kind="route" id={item.route.id} authorId={item.route.author.id} className="rounded-pill text-ink-muted" />}
              menuSlot={<RouteMenu routeId={item.route.id} authorId={item.route.author.id} story={item.route.story} />}
              renderRating={(value) => <RateRoute routeId={item.route.id} value={value} />}
              renderComments={(c) => (
                <Comments target={{ kind: 'route', id: item.route.id }} ownerId={item.route.author.id} {...c} />
              )}
            />
          ) : (
            <PostCard
              post={item.post}
              likeSlot={<LikeButton postId={item.post.id} liked={item.post.likedByMe} likesCount={item.post.likesCount} />}
              saveSlot={<SaveButton postId={item.post.id} saved={item.post.savedByMe} />}
              actions={<ShareButton kind="post" id={item.post.id} authorId={item.post.author.id} />}
              moreSlot={<PostMenu postId={item.post.id} authorId={item.post.author.id} text={item.post.text} />}
              renderComments={(c) => (
                <Comments
                  target={{ kind: 'post', id: item.post.id }}
                  ownerId={item.post.author.id}
                  className="mx-4 mb-2 mt-1"
                  {...c}
                />
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}
