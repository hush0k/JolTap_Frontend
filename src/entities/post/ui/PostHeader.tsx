import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MoreHorizontal } from 'lucide-react'
import { Avatar } from '@/shared/ui/Avatar'
import { IconButton } from '@/shared/ui/IconButton'
import { RankChip } from '@/shared/ui/RankChip'
import { formatPostDate } from '../lib/formatPostDate'
import type { PostDto } from '../model/types'

type PostHeaderProps = {
  post: PostDto
  onAuthorClick?: () => void
  onMoreClick?: () => void
  moreSlot?: ReactNode
}

export function PostHeader({ post, onAuthorClick, onMoreClick, moreSlot }: PostHeaderProps) {
  const { t, i18n } = useTranslation('post')
  const { author } = post
  const name = author.displayName ?? author.username

  const identity = (
    <>
      <Avatar src={author.avatarUrl ?? undefined} alt={name} size={40} />
      <span className="flex min-w-0 flex-col items-start gap-[3px]">
        <span className="max-w-full truncate text-body font-semibold text-ink">{name}</span>
        <span className="flex items-center gap-2">
          <RankChip level={author.rank.level} label={author.rank.title} size="sm" />
          <time dateTime={post.createdAt} className="text-badge font-normal text-ink-muted">
            {formatPostDate(post.createdAt, i18n.language)}
          </time>
        </span>
      </span>
    </>
  )

  const identityClass = 'flex min-w-0 flex-1 items-center gap-2.5 text-left'

  return (
    <header className="flex items-center gap-2.5">
      {onAuthorClick ? (
        <button
          type="button"
          onClick={onAuthorClick}
          aria-label={t('post.authorProfile', { name })}
          className={`${identityClass} rounded-md`}
        >
          {identity}
        </button>
      ) : (
        <div className={identityClass}>{identity}</div>
      )}
      {(onMoreClick || moreSlot) && (
        <div className="relative -mr-2 shrink-0">
          {onMoreClick && (
            <IconButton
              icon={MoreHorizontal}
              aria-label={t('post.more')}
              onClick={onMoreClick}
              className="text-ink-muted"
            />
          )}
          {moreSlot}
        </div>
      )}
    </header>
  )
}
