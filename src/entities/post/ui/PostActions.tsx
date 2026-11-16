import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Bookmark, Heart, MessageCircle, Share2 } from 'lucide-react'
import { IconButton } from '@/shared/ui/IconButton'

type PostActionsProps = {
  liked: boolean
  likesCount: number
  commentsCount: number
  saved: boolean
  onLike?: () => void
  onSave?: () => void
  onShare?: () => void
  onCommentsClick?: () => void
  actions?: ReactNode
}

const pill =
  'inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-pill px-3 text-body-sm font-semibold transition motion-reduce:transition-none'

export function PostActions({
  liked,
  likesCount,
  commentsCount,
  saved,
  onLike,
  onSave,
  onShare,
  onCommentsClick,
  actions,
}: PostActionsProps) {
  const { t } = useTranslation('post')
  const counter = (
    <span aria-live="polite" className="font-mono text-num">
      {likesCount}
    </span>
  )
  const comments = (
    <>
      <MessageCircle aria-hidden className="size-5" />
      <span className="font-mono text-num">{commentsCount}</span>
    </>
  )

  return (
    <div className="-mx-2 flex items-center gap-0.5">
      {onLike && (
        <button
          type="button"
          aria-pressed={liked}
          aria-label={`${t(liked ? 'post.unlike' : 'post.like')}, ${t('post.likesCount', { count: likesCount })}`}
          onClick={onLike}
          className={`${pill} ${liked ? 'bg-like-bg text-like' : 'text-ink-muted hover:bg-surface-soft'}`}
        >
          <Heart aria-hidden className={`size-5 ${liked ? 'fill-current' : ''}`} />
          {counter}
        </button>
      )}
      {onCommentsClick ? (
        <button
          type="button"
          aria-label={t('post.openComments')}
          onClick={onCommentsClick}
          className={`${pill} text-ink-muted hover:bg-surface-soft`}
        >
          {comments}
        </button>
      ) : (
        <span
          role="img"
          aria-label={t('post.commentsCount', { count: commentsCount })}
          className={`${pill} text-ink-muted`}
        >
          {comments}
        </span>
      )}
      {actions}
      <span className="flex-1" />
      {onSave && (
        <button
          type="button"
          aria-pressed={saved}
          aria-label={t(saved ? 'post.saved' : 'post.save')}
          onClick={onSave}
          className={`${pill} ${saved ? 'bg-active-bg text-active-ink' : 'text-ink-muted hover:bg-surface-soft'}`}
        >
          <Bookmark aria-hidden className={`size-5 ${saved ? 'fill-current' : ''}`} />
        </button>
      )}
      {onShare && (
        <IconButton
          icon={Share2}
          aria-label={t('post.share')}
          onClick={onShare}
          className="rounded-pill text-ink-muted"
        />
      )}
    </div>
  )
}
