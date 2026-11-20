import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MoreHorizontal } from 'lucide-react'
import { useRankName } from '@/shared/lib/rankName'
import { Avatar } from '@/shared/ui/Avatar'
import { IconButton } from '@/shared/ui/IconButton'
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
  const rankName = useRankName()
  const { author } = post
  const name = author.displayName ?? author.username

  const identity = (
    <>
      <Avatar src={author.avatarUrl ?? undefined} alt={name} size={40} />
      <span className="flex min-w-0 flex-col items-start">
        <span className="max-w-full truncate text-body-sm font-semibold leading-[1.3] text-ink">{name}</span>
        <span className="max-w-full truncate text-counter font-normal leading-[1.4] text-ink-muted">
          {rankName(author.rank.level)} · <time dateTime={post.createdAt}>{formatPostDate(post.createdAt, i18n.language)}</time>
        </span>
      </span>
    </>
  )

  const identityClass = 'flex min-w-0 flex-1 items-center gap-2.5 text-left'

  return (
    <header className="flex items-center gap-2.5 px-4 pb-3 pt-3">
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
