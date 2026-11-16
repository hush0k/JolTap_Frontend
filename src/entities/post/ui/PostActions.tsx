import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MessageCircle, Share2 } from 'lucide-react'
import { IconButton } from '@/shared/ui/IconButton'

type PostActionsProps = {
  commentsCount: number
  // Like and save controls are supplied by features
  likeSlot?: ReactNode
  saveSlot?: ReactNode
  onShare?: () => void
  onCommentsClick?: () => void
  actions?: ReactNode
}

const pill =
  'inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-pill px-3 text-body-sm font-semibold transition motion-reduce:transition-none'

export function PostActions({
  commentsCount,
  likeSlot,
  saveSlot,
  onShare,
  onCommentsClick,
  actions,
}: PostActionsProps) {
  const { t } = useTranslation('post')
  const comments = (
    <>
      <MessageCircle aria-hidden className="size-5" />
      <span className="font-mono text-num">{commentsCount}</span>
    </>
  )

  return (
    <div className="-mx-2 flex items-center gap-0.5">
      {likeSlot}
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
      {saveSlot}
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
