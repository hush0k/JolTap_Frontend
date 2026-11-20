import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MessageCircle, Share2 } from 'lucide-react'

type PostActionsProps = {
  commentsCount: number
  // Like and save controls are supplied by features
  likeSlot?: ReactNode
  saveSlot?: ReactNode
  onShare?: () => void
  onCommentsClick?: () => void
  actions?: ReactNode
}

const btn =
  'inline-flex size-11 items-center justify-center rounded-field text-ink transition hover:bg-surface-soft motion-reduce:transition-none'

export function PostActions({
  commentsCount,
  likeSlot,
  saveSlot,
  onShare,
  onCommentsClick,
  actions,
}: PostActionsProps) {
  const { t } = useTranslation('post')
  const icon = <MessageCircle aria-hidden className="size-6" strokeWidth={1.8} />

  return (
    <div className="flex items-center px-1 pt-0.5">
      {likeSlot}
      {onCommentsClick ? (
        <button type="button" aria-label={t('post.openComments')} onClick={onCommentsClick} className={btn}>
          {icon}
        </button>
      ) : (
        <span role="img" aria-label={t('post.commentsCount', { count: commentsCount })} className={btn}>
          {icon}
        </span>
      )}
      {onShare && (
        <button type="button" aria-label={t('post.share')} onClick={onShare} className={btn}>
          <Share2 aria-hidden className="size-6" strokeWidth={1.8} />
        </button>
      )}
      {actions}
      <span className="flex-1" />
      {saveSlot}
    </div>
  )
}
