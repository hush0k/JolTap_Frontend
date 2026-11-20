import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useRankName } from '@/shared/lib/rankName'
import { RankChip } from '@/shared/ui/RankChip'
import { displayNameOf } from '../lib/formatUser'
import type { UserDto } from '../model/types'
import { UserAvatar } from './UserAvatar'

export type UserCardProps = {
  user: UserDto
  variant?: 'compact' | 'full'
  // Slot for the follow button
  actions?: ReactNode
  // Full variant only: rank progress block (ignored in compact)
  rankSlot?: ReactNode
  href?: string
  onClick?: () => void
  className?: string
}

function Stat({ value, label, locale }: { value: number; label: string; locale: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-0.5">
      <span className="font-mono text-[18px] font-medium leading-tight text-ink">
        {new Intl.NumberFormat(locale).format(value)}
      </span>
      <span className="max-w-full truncate text-counter font-normal text-ink-muted">{label}</span>
    </div>
  )
}

export function UserCard({
  user,
  variant = 'compact',
  actions,
  rankSlot,
  href,
  onClick,
  className = '',
}: UserCardProps) {
  const { t, i18n } = useTranslation('user')
  const rankName = useRankName()
  const locale = i18n.language
  const name = displayNameOf(user)
  const interactive = Boolean(href || onClick)
  const cardLabel = t('user.cardLabel', { name })

  // The name is the single link/button target; the whole card is covered via ::after
  // so the actions slot stays a separate control.
  const nameClass = `block min-w-0 truncate text-left ${
    interactive
      ? 'cursor-pointer after:absolute after:inset-0 after:rounded-[inherit] after:content-[""] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring'
      : ''
  }`
  const nameEl = href ? (
    <a href={href} onClick={onClick} aria-label={cardLabel} className={nameClass}>
      {name}
    </a>
  ) : onClick ? (
    <button type="button" onClick={onClick} aria-label={cardLabel} className={nameClass}>
      {name}
    </button>
  ) : (
    <span className={nameClass}>{name}</span>
  )

  if (variant === 'full') {
    return (
      <article
        className={`relative flex flex-col gap-4 rounded-lg bg-card p-5 shadow-raised ${className}`}
      >
        <div className="flex items-center gap-4">
          <UserAvatar src={user.avatarUrl} name={name} className="size-18 text-[27px]" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="min-w-0 text-[18px] font-semibold leading-[1.2] text-ink">{nameEl}</h3>
            <p className="truncate text-body-sm text-ink-muted">@{user.username}</p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {user.rank && <RankChip level={user.rank.level} label={rankName(user.rank.level)} className="self-start" />}
          {rankSlot}
        </div>
        <div className="grid grid-cols-3 gap-2 border-y border-hairline py-3">
          <Stat locale={locale} value={user.routesCount ?? 0} label={t('user.routes', { count: user.routesCount ?? 0 })} />
          <Stat locale={locale} value={user.followersCount} label={t('user.followers', { count: user.followersCount })} />
          <Stat locale={locale} value={user.followingCount} label={t('user.following', { count: user.followingCount })} />
        </div>
        {actions && <div className="relative z-10">{actions}</div>}
      </article>
    )
  }

  return (
    <article
      className={`relative flex items-center gap-3 rounded-md bg-card py-3 pl-4 pr-3 shadow-raised ${className}`}
    >
      <UserAvatar src={user.avatarUrl} name={name} className="size-11 text-[17px]" />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <p className="w-full min-w-0 text-body font-semibold text-ink">{nameEl}</p>
        {user.rank && (
          <RankChip level={user.rank.level} label={rankName(user.rank.level)} className="h-5! gap-1.5! px-2! text-counter" />
        )}
      </div>
      {actions && <div className="relative z-10 shrink-0">{actions}</div>}
    </article>
  )
}
