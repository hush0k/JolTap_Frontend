import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bookmark, Heart, MessageCircle, Share, Users } from 'lucide-react'
import { Button } from '@/shared/ui/Button'
import { IconButton } from '@/shared/ui/IconButton'
import type { RouteSummaryDto } from '../model/types'

const pill =
  'inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-pill px-3 text-body-sm font-semibold transition motion-reduce:transition-none hover:bg-surface-soft'

// Stubs: local state only, no network. Replaced by feature slots later.
type RouteActionsProps = {
  route: RouteSummaryDto
  // Shown only while the card is collapsed; expands the card with comments open
  onViewComments?: () => void
  // The comment icon: opens the comments of the card (or closes them)
  onCommentClick?: () => void
}

export function RouteActions({ route, onViewComments, onCommentClick }: RouteActionsProps) {
  const { t } = useTranslation('route')
  const [followed, setFollowed] = useState(route.followedByMe)
  const [liked, setLiked] = useState(route.likedByMe)
  const [saved, setSaved] = useState(route.savedByMe)
  const followers = route.followersCount + (followed && !route.followedByMe ? 1 : 0) - (!followed && route.followedByMe ? 1 : 0)
  const likes = route.likesCount + (liked ? 1 : 0) - (route.likedByMe ? 1 : 0)
  const saves = route.savesCount + (saved ? 1 : 0) - (route.savedByMe ? 1 : 0)

  return (
    <div className="flex flex-col gap-2.5 border-t border-hairline pt-4">
      <Button
        variant={followed ? 'outline' : 'primary'}
        fit="full"
        aria-pressed={followed}
        onClick={() => setFollowed((v) => !v)}
      >
        {followed ? t('route.following') : t('route.follow')}
      </Button>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-badge font-normal text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <Users aria-hidden className="size-4" />
          {t('route.followedLabel')}: <b className="font-mono font-semibold text-ink">{followers}</b>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Bookmark aria-hidden className="size-4" />
          {t('route.savedLabel')}: <b className="font-mono font-semibold text-ink">{saves}</b>
        </span>
      </p>
      <div className="-mx-2 flex items-center gap-0.5">
        <button
          type="button"
          aria-pressed={liked}
          aria-label={liked ? t('route.unlike') : t('route.like')}
          onClick={() => setLiked((v) => !v)}
          className={`${pill} ${liked ? 'text-like' : 'text-ink-muted'}`}
        >
          <Heart aria-hidden className={`size-5 ${liked ? 'fill-current' : ''}`} />
        </button>
        <IconButton icon={MessageCircle} aria-label={t('route.comment')} onClick={onCommentClick} className="rounded-pill text-ink-muted" />
        <IconButton icon={Share} aria-label={t('route.share')} className="rounded-pill text-ink-muted" />
        <span className="flex-1" />
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? t('route.unsave') : t('route.save')}
          onClick={() => setSaved((v) => !v)}
          className={`${pill} ${saved ? 'text-ink' : 'text-ink-muted'}`}
        >
          <Bookmark aria-hidden className={`size-5 ${saved ? 'fill-current' : ''}`} />
          {saved ? t('route.saved') : t('route.save')}
        </button>
      </div>
      <p className="text-badge font-normal text-ink-muted">
        {t('route.likesTitle')} <b className="font-mono font-semibold text-ink">{likes}</b>
        {' · '}
        {t('route.commentsTitle')} <b className="font-mono font-semibold text-ink">{route.commentsCount}</b>
      </p>
      {route.commentsCount > 0 && onViewComments && (
        <button type="button" onClick={onViewComments} className="h-11 w-fit rounded-sm text-body-sm text-ink-muted">
          {t('route.commentsMore')}
        </button>
      )}
    </div>
  )
}
