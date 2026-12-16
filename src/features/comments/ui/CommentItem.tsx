import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Heart } from 'lucide-react'
import { useRankName } from '@/shared/lib/rankName'
import { Avatar } from '@/shared/ui/Avatar'
import { useLikeComment } from '../api/useComments'
import { formatCommentDate } from '../lib/formatCommentDate'
import type { CommentDto } from '../model/types'

// Longer comments are cut with a "more" button
const PREVIEW_LENGTH = 180

export type ReplyTarget = { id: string; name: string; threadId: string }

type CommentItemProps = {
  comment: CommentDto
  // Author of the post or route: gets the "Author" tag
  ownerId: string
  // Set for replies: the top-level comment they belong to
  threadId?: string
  onReply: (to: ReplyTarget) => void
  // Replies block of a top-level comment: toggle button and list
  replies?: ReactNode
}

const action = 'inline-flex h-9 items-center gap-1.5 rounded-field text-body-sm font-semibold focus-visible:outline-2 focus-visible:outline-focus-ring'

export function CommentItem({ comment, ownerId, threadId, onReply, replies }: CommentItemProps) {
  const { t, i18n } = useTranslation('comments')
  const rankName = useRankName()
  const like = useLikeComment(comment.id)
  const [expanded, setExpanded] = useState(false)
  const isReply = threadId !== undefined
  const long = comment.text.length > PREVIEW_LENGTH
  const { author } = comment
  const label = t(comment.likedByMe ? 'comments.unlike' : 'comments.like', { count: comment.likesCount })

  return (
    <li className="flex flex-col gap-1">
      <div className="flex gap-3">
        <Avatar src={author.avatarUrl ?? undefined} alt={author.displayName} size={isReply ? 32 : 40} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-1.5 text-body-sm">
            <span className="font-bold text-ink">{author.displayName}</span>
            {author.id === ownerId && (
              <span className="rounded-xs bg-active-bg px-1.5 text-badge text-active-ink">{t('comments.authorTag')}</span>
            )}
            <span className="text-counter text-ink-muted">
              {rankName(author.rankLevel)} · {formatCommentDate(comment.createdAt, i18n.language)}
            </span>
          </p>
          <p className="whitespace-pre-line break-words text-body text-ink">
            {long && !expanded ? `${comment.text.slice(0, PREVIEW_LENGTH).trimEnd()}… ` : comment.text}
            {long && (
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded((v) => !v)}
                className="text-ink-muted focus-visible:outline-2 focus-visible:outline-focus-ring"
              >
                {expanded ? t('comments.collapse') : t('comments.expand')}
              </button>
            )}
          </p>
          <div className="flex items-center gap-5 text-ink-muted">
            <button
              type="button"
              aria-pressed={comment.likedByMe}
              aria-label={label}
              onClick={() => like.mutate({ like: !comment.likedByMe })}
              className={`${action} ${comment.likedByMe ? 'text-like' : ''}`}
            >
              <Heart aria-hidden className={`size-4 ${comment.likedByMe ? 'fill-current' : ''}`} />
              <span className="font-mono">{comment.likesCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onReply({ id: comment.id, name: author.displayName, threadId: threadId ?? comment.id })}
              className={action}
            >
              {t('comments.reply')}
            </button>
          </div>
        </div>
      </div>
      {replies && <div className="ml-13">{replies}</div>}
    </li>
  )
}
