import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MoreHorizontal, Star } from 'lucide-react'
import { Avatar } from '@/shared/ui/Avatar'
import { IconButton } from '@/shared/ui/IconButton'
import { Tag } from '@/shared/ui/Tag'
import { formatRating } from '../lib/formatRoute'
import { formatRouteTime } from '../lib/formatRouteTime'
import type { RouteSummaryDto } from '../model/types'

type RouteHeaderProps = {
  route: RouteSummaryDto
  onAuthorClick?: () => void
  onMoreClick?: () => void
  // Menu supplied by a feature, drawn in place of the plain More button
  moreSlot?: ReactNode
  hideMore?: boolean
}

export function RouteHeader({ route, onAuthorClick, onMoreClick, moreSlot, hideMore = false }: RouteHeaderProps) {
  const { t, i18n } = useTranslation('route')
  const { author, rating } = route
  const name = author.displayName || author.username

  const identity = (
    <>
      <Avatar src={author.avatarUrl ?? undefined} alt={name} size={40} />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-[3px]">
        <div className="flex max-w-full items-center gap-2">
          <span className="truncate text-body font-semibold text-ink">{name}</span>
          {author.role === 'guide' && <Tag tone="nature">{t('route.guide')}</Tag>}
        </div>
        <div className="flex flex-wrap items-center gap-x-2 text-badge font-normal text-ink-muted">
          <time dateTime={route.createdAt}>{formatRouteTime(route.createdAt, i18n.language)}</time>
          {rating && (
            <span className="inline-flex items-center gap-1">
              <Star aria-hidden className="size-3.5" />
              <span className="font-mono text-num">{formatRating(rating.avg, i18n.language)}</span>
              <span>{t('route.ratingCount', { count: rating.count })}</span>
            </span>
          )}
        </div>
      </div>
    </>
  )
  const identityClass = 'flex min-w-0 flex-1 items-center gap-2.5 text-left'

  return (
    <header className="flex items-center gap-2.5">
      {onAuthorClick ? (
        <button
          type="button"
          onClick={onAuthorClick}
          aria-label={t('route.authorProfile', { name })}
          className={`${identityClass} rounded-md`}
        >
          {identity}
        </button>
      ) : (
        <div className={identityClass}>{identity}</div>
      )}
      {hideMore ? null : moreSlot ? (
        <div className="relative -mr-2 shrink-0">{moreSlot}</div>
      ) : (
        <IconButton
          icon={MoreHorizontal}
          aria-label={t('route.more')}
          onClick={onMoreClick}
          className="-mr-2 shrink-0 text-ink-muted"
        />
      )}
    </header>
  )
}
