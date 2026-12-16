import { useId, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MapPin } from 'lucide-react'
import { needsTruncation, truncateText } from '../lib/truncate'
import type { PostDto } from '../model/types'
import { PostActions } from './PostActions'
import { PostHeader } from './PostHeader'
import { PostMosaic } from './PostMosaic'

export type PostCardProps = {
  post: PostDto
  // Like and save controls supplied by features
  likeSlot?: ReactNode
  saveSlot?: ReactNode
  onShare?: () => void
  onCommentsClick?: () => void
  // Comments block supplied by a feature; the card only owns the open state
  renderComments?: (comments: { id: string; open: boolean; onClose: () => void }) => ReactNode
  onMoreClick?: () => void
  // Extra content next to the "More" button (e.g. a menu supplied by a feature)
  moreSlot?: ReactNode
  // Extra action buttons inserted into the action row
  actions?: ReactNode
  onAuthorClick?: () => void
  defaultExpanded?: boolean
}

export function PostCard({
  post,
  likeSlot,
  saveSlot,
  onShare,
  onCommentsClick,
  renderComments,
  onMoreClick,
  moreSlot,
  actions,
  onAuthorClick,
  defaultExpanded = false,
}: PostCardProps) {
  const { t } = useTranslation('post')
  const textId = useId()
  const commentsId = useId()
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const text = post.text
  const long = text ? needsTruncation(text) : false

  return (
    <article className="flex flex-col overflow-hidden rounded-md bg-card pb-2 text-ink">
      <PostHeader
        post={post}
        onAuthorClick={onAuthorClick}
        onMoreClick={onMoreClick}
        moreSlot={moreSlot}
      />

      <PostMosaic images={post.images} />

      <PostActions
        commentsCount={post.commentsCount}
        likeSlot={likeSlot}
        saveSlot={saveSlot}
        onShare={onShare}
        onCommentsClick={onCommentsClick ?? (renderComments ? () => setCommentsOpen(true) : undefined)}
        actions={actions}
      />

      <p className="px-4 text-body-sm text-ink-muted">
        {t('post.likes')} <b className="font-mono font-semibold text-ink">{post.likesCount}</b> · {t('post.comments')}{' '}
        <b className="font-mono font-semibold text-ink">{post.commentsCount}</b>
      </p>

      {text && (
        <div className="px-4 pt-2">
          <p id={textId} className="whitespace-pre-line text-body">
            <b className="font-semibold">{post.author.displayName ?? post.author.username}</b>{' '}
            {long && !expanded ? truncateText(text) : text}
            {long && (
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={textId}
                onClick={() => setExpanded((v) => !v)}
                className="-my-3 inline-flex h-11 items-center px-1 text-body text-ink-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring"
              >
                {expanded ? t('post.collapse') : t('post.expand')}
              </button>
            )}
          </p>
        </div>
      )}

      {post.location && (
        <p className="flex items-center gap-1 px-4 pt-1.5 text-caption text-ink-muted">
          <MapPin aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate">{post.location}</span>
        </p>
      )}

      <div className="px-4">
        <button
          type="button"
          aria-expanded={commentsOpen}
          aria-controls={commentsId}
          onClick={() => setCommentsOpen((v) => !v)}
          className="inline-flex min-h-11 items-center text-left text-body-sm text-ink-muted focus-visible:outline-2 focus-visible:outline-focus-ring"
        >
          {commentsOpen ? t('post.hideComments') : post.commentsCount > 0 ? t('post.viewComments', { count: post.commentsCount }) : t('post.viewCommentsNoCount')}
        </button>
      </div>

      {renderComments?.({ id: commentsId, open: commentsOpen, onClose: () => setCommentsOpen(false) })}
    </article>
  )
}
