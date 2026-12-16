import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useMatch } from 'react-router'
import { displayNameOf, useCurrentUser } from '@/entities/user'
import { useRankName } from '@/shared/lib/rankName'
import { MAX_RANK_LEVEL } from '@/shared/lib/rankScale'
import { Avatar } from '@/shared/ui/Avatar'
import { RankChip } from '@/shared/ui/RankChip'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'

type MenuId = 'feed' | 'mates' | 'mine' | 'rating' | 'saved' | 'settings'

// [id, route, svg path, fillable]; icons come from the mockup (no lucide equivalents)
const menu: readonly { id: MenuId; to: string; end: boolean; path: string; fillable: boolean }[] = [
  { id: 'feed', to: '/', end: true, fillable: true, path: 'M4 10.5L12 4l8 6.5V20h-5v-6h-6v6H4z' },
  {
    id: 'mates',
    to: '/friends',
    end: false,
    fillable: true,
    path: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c.6-3.8 3.2-6 6.5-6s5.9 2.2 6.5 6zM16 4.2a3.3 3.3 0 010 6.6M17.5 14.2c2.3.6 3.6 2.6 4 5.8h-3.3',
  },
  {
    id: 'mine',
    to: '/routes',
    end: false,
    fillable: false,
    path: 'M5 19a2 2 0 100-4 2 2 0 000 4zM19 9a2 2 0 100-4 2 2 0 000 4zM7 17h6a3 3 0 000-6h-2a3 3 0 010-6h6',
  },
  {
    id: 'rating',
    to: '/rating',
    end: false,
    fillable: false,
    path: 'M8 4h8v5a4 4 0 01-8 0zM5 5H3v2a3 3 0 003 3M19 5h2v2a3 3 0 01-3 3M12 13v4M8 20h8',
  },
  { id: 'saved', to: '/saved', end: false, fillable: true, path: 'M6 3h12v18l-6-4-6 4z' },
  {
    id: 'settings',
    to: '/settings',
    end: false,
    fillable: false,
    path: 'M12 15a3 3 0 100-6 3 3 0 000 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4',
  },
]

export interface HomeSidebarLeftProps {
  // Counter pills next to menu items (e.g. new mate requests)
  badges?: Partial<Record<MenuId, number>>
}

function MenuItem({
  item,
  label,
  badge,
}: {
  item: (typeof menu)[number]
  label: string
  badge?: number
}) {
  const isActive = useMatch({ path: item.to, end: item.end }) !== null
  return (
    <Link
      to={item.to}
      aria-current={isActive ? 'page' : undefined}
      className={`flex h-12 items-center gap-3 rounded-field px-3 text-button transition motion-reduce:transition-none ${
        isActive ? 'bg-active-bg text-active-ink' : 'text-ink hover:bg-surface-soft'
      }`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        width={22}
        height={22}
        fill={isActive && item.fillable ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={item.path} />
      </svg>
      <span className="flex-1">{label}</span>
      {badge ? (
        <span
          aria-hidden
          className="inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-pill bg-primary px-1.75 text-counter font-semibold text-on-primary"
        >
          {badge}
        </span>
      ) : null}
    </Link>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className="text-card-title font-bold text-ink">{value}</span>
      <span className="text-caption font-normal text-ink-muted [overflow-wrap:anywhere]">{label}</span>
    </div>
  )
}

// Left column of the home screen (desktop): profile summary + section menu
export function HomeSidebarLeft({ badges }: HomeSidebarLeftProps) {
  const { t } = useTranslation('homeSidebarLeft')
  const rankName = useRankName()
  const { data: user, isPending } = useCurrentUser()

  return (
    <aside
      aria-label={t('homeSidebarLeft.profileLabel')}
      className="flex flex-col gap-4 pb-8 pl-6 pr-3 pt-6"
    >
      {isPending ? (
        <SkeletonGroup className="flex flex-col gap-3.5 rounded-md bg-card p-5">
          <Skeleton variant="circle" className="size-14" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-24" />
        </SkeletonGroup>
      ) : user ? (
        <section className="flex flex-col gap-3.5 rounded-md bg-card p-5">
          <div className="flex items-center gap-3">
            <Avatar src={user.avatarUrl ?? undefined} alt={displayNameOf(user)} size={56} />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-card-title font-bold text-ink">
                {displayNameOf(user)}
              </span>
              <span className="truncate text-body-sm text-ink-muted">@{user.username}</span>
            </div>
          </div>
          {user.rank ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <RankChip level={user.rank.level} label={rankName(user.rank.level)} size="md" />
                <span className="font-mono text-caption tracking-wider text-ink-muted">
                  {t('homeSidebarLeft.level', { level: user.rank.level, max: MAX_RANK_LEVEL })}
                </span>
              </div>
              {user.rankProgress ? (
                <>
                  <ProgressBar
                    value={user.rankProgress.points}
                    max={user.rankProgress.nextLevelPoints}
                    aria-label={t('homeSidebarLeft.progress')}
                  />
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-caption tracking-wider text-ink">
                      {t('homeSidebarLeft.points', {
                        xp: user.rankProgress.points,
                        next: user.rankProgress.nextLevelPoints,
                      })}
                    </span>
                    <span className="text-counter text-ink-muted">
                      {t('homeSidebarLeft.untilRank', {
                        name: rankName(Math.min(MAX_RANK_LEVEL, user.rank.level + 1)),
                        xp: user.rankProgress.nextLevelPoints - user.rankProgress.points,
                      })}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-dashed border-border-strong text-body-sm text-ink-muted"
              >
                ?
              </span>
              <p className="text-counter text-ink-muted">
                <b className="font-semibold text-ink">{t('homeSidebarLeft.noRankTitle')}</b>{' '}
                {t('homeSidebarLeft.noRankHint')}
              </p>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            <Stat value={user.routesCount ?? 0} label={t('homeSidebarLeft.routes')} />
            <Stat value={user.followersCount} label={t('homeSidebarLeft.followers')} />
            <Stat value={user.followingCount} label={t('homeSidebarLeft.following')} />
          </div>
          <Link
            to="/profile"
            className="inline-flex items-center gap-1 text-button font-bold text-ink hover:text-primary"
          >
            {t('homeSidebarLeft.myProfile')}
            <ArrowRight aria-hidden size={16} />
          </Link>
        </section>
      ) : null}
      <nav aria-label={t('homeSidebarLeft.navLabel')} className="flex flex-col gap-0.5 rounded-md bg-card p-2">
        {menu.map((item) => (
          <MenuItem
            key={item.id}
            item={item}
            label={t(`homeSidebarLeft.${item.id}`)}
            badge={badges?.[item.id]}
          />
        ))}
      </nav>
      <p className="px-2 text-caption leading-relaxed text-ink-muted">{t('homeSidebarLeft.footer')}</p>
    </aside>
  )
}
