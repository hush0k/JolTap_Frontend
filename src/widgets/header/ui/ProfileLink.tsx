import { ChevronDown, HelpCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { displayNameOf, useCurrentUser } from '@/entities/user'
import { useRankName } from '@/shared/lib/rankName'
import { Avatar } from '@/shared/ui/Avatar'
import { RankChip } from '@/shared/ui/RankChip'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'
import { Tooltip } from '@/shared/ui/Tooltip'

const wrapperClass =
  'relative flex h-13 items-center gap-3 rounded-field py-1.5 pl-1.5 pr-1 transition hover:bg-surface-soft motion-reduce:transition-none'
// Stretched link: the whole pill is clickable while the help button stays a separate control
const linkClass = 'truncate text-button text-ink after:absolute after:inset-0 after:rounded-field after:content-[""]'

export function ProfileLink() {
  const { t } = useTranslation('header')
  const { data: user, isPending } = useCurrentUser()
  const rankName = useRankName()

  if (isPending) {
    return (
      <SkeletonGroup className={wrapperClass}>
        <Skeleton variant="circle" className="size-10" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
      </SkeletonGroup>
    )
  }

  if (!user) {
    return (
      <div className={wrapperClass}>
        <Avatar alt={t('header.profile')} size={40} />
        <Link to="/profile" className={linkClass}>
          {t('header.profile')}{' '}
          <span className="sr-only">{t('header.openProfile')}</span>
        </Link>
        <ChevronDown aria-hidden size={16} className="text-ink-muted" />
      </div>
    )
  }

  const name = displayNameOf(user)

  return (
    <div className={wrapperClass}>
      <Avatar src={user.avatarUrl ?? undefined} alt={name} size={40} />
      <div className="flex min-w-0 flex-col items-start">
        <Link to="/profile" className={linkClass}>
          {name}{' '}
          <span className="sr-only">{t('header.openProfile')}</span>
        </Link>
        <div className="flex items-center gap-1.5 text-caption text-ink-muted">
          <span className="truncate">@{user.username}</span>
          {user.rank ? (
            <RankChip level={user.rank.level} label={rankName(user.rank.level)} size="xs" amber />
          ) : (
            <>
              <span>· {t('header.noRank')}</span>
              <Tooltip text={t('header.howToGetRank')} placement="bottom" className="relative z-10">
                <button
                  type="button"
                  aria-label={t('header.howToGetRank')}
                  className="relative inline-flex size-4 cursor-pointer items-center justify-center rounded-full text-ink-muted before:absolute before:-inset-3 before:content-[''] hover:text-ink"
                >
                  <HelpCircle aria-hidden size={14} />
                </button>
              </Tooltip>
            </>
          )}
        </div>
      </div>
      <ChevronDown aria-hidden size={16} className="text-ink-muted" />
    </div>
  )
}
