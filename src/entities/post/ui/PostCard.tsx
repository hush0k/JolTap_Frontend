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
  // Controlled values; default to the post data
  liked?: boolean
  likesCount?: number
  onLike?: () => void
  saved?: boolean
  onSave?: () => void
  onShare?: () => void
  onCommentsClick?: () => void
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
  liked,
  likesCount,
  onLike,
  saved,
  onSave,
  onShare,
  onCommentsClick,
  onMoreClick,
  moreSlot,
  actions,
  onAuthorClick,
  defaultExpanded = false,
}: PostCardProps) {
  const { t } = useTranslation('post')
  const textId = useId()
  const [expanded, setExpanded] = useState(defaultExpanded)
  const text = post.text
  const long = text ? needsTruncation(text) : false

  return (
    <article className="flex flex-col gap-3 rounded-lg bg-card px-4 pb-2 pt-4 text-ink shadow-raised">
      <PostHeader
        post={post}
        onAuthorClick={onAuthorClick}
        onMoreClick={onMoreClick}
        moreSlot={moreSlot}
      />

      <PostMosaic images={post.images} />

      {text && (
        <div>
          <p id={textId} className="whitespace-pre-line text-body">
            {long && !expanded ? truncateText(text) : text}
          </p>
          {long && (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={textId}
              onClick={() => setExpanded((v) => !v)}
              className="-my-3 inline-flex h-11 items-center text-body font-semibold underline"
            >
              {expanded ? t('post.collapse') : t('post.expand')}
            </button>
          )}
        </div>
      )}

      {post.location && (
        <span className="inline-flex h-7 w-fit max-w-full items-center gap-1.5 rounded-sm bg-surface-soft pl-2 pr-2.5 text-badge text-ink">
          <MapPin aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate">{post.location}</span>
        </span>
      )}

      <PostActions
        liked={liked ?? post.likedByMe}
        likesCount={likesCount ?? post.likesCount}
        commentsCount={post.commentsCount}
        saved={saved ?? post.savedByMe}
        onLike={onLike}
        onSave={onSave}
        onShare={onShare}
        onCommentsClick={onCommentsClick}
        actions={actions}
      />
    </article>
  )
}
