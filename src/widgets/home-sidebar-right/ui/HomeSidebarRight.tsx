import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ArrowRight, Star } from 'lucide-react'
import { displayNameOf, useFollow } from '@/entities/user'
import { formatRating } from '@/entities/route'
import { useRankName } from '@/shared/lib/rankName'
import { Avatar } from '@/shared/ui/Avatar'
import { RankChip } from '@/shared/ui/RankChip'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'
import { useMateSuggestions, usePopularRoutes, useTopTravelers } from '../api/hooks'
import { shortName } from '../lib/shortName'

function Block({ title, href, children }: { title: string; href: string; children: ReactNode }) {
  const { t } = useTranslation('homeSidebarRight')
  return (
    <section className="flex flex-col gap-0.5 rounded-md bg-card py-3.5 pl-5 pr-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="truncate text-button-lg text-ink">{title}</h2>
        <Link
          to={href}
          className="inline-flex shrink-0 items-center gap-1 rounded-xs text-button text-active-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
        >
          {t('homeSidebarRight.all')}
          <ArrowRight aria-hidden size={14} />
        </Link>
      </div>
      {children}
    </section>
  )
}

function ListSkeleton() {
  return (
    <SkeletonGroup className="flex flex-col gap-3 py-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton variant="circle" className="size-8" />
          <Skeleton className="h-4 w-32" />
        </div>
      ))}
    </SkeletonGroup>
  )
}

function PreviewIcon() {
  return (
    <svg viewBox="0 0 56 56" width="44" height="44" aria-hidden className="shrink-0 rounded-sm">
      <rect width="56" height="56" className="fill-active-bg" />
      <path d="M0 44 Q14 30 28 38 T56 30 V56 H0Z" className="fill-surface-soft" />
      <polyline points="8,44 20,32 34,38 48,16" fill="none" strokeLinejoin="round" strokeLinecap="round" className="stroke-canvas" strokeWidth="5" />
      <polyline points="8,44 20,32 34,38 48,16" fill="none" strokeLinejoin="round" strokeLinecap="round" className="stroke-primary" strokeWidth="2.5" />
      <circle cx="8" cy="44" r="4" className="fill-primary stroke-canvas" strokeWidth="2" />
      <rect x="44.5" y="12.5" width="7" height="7" rx="2" className="fill-ink stroke-canvas" strokeWidth="2" />
    </svg>
  )
}

export function HomeSidebarRight() {
  const { t, i18n } = useTranslation('homeSidebarRight')
  const rankName = useRankName()
  const top = useTopTravelers()
  const mates = useMateSuggestions()
  const routes = usePopularRoutes()
  const follow = useFollow()

  const failed = <p className="py-3 text-body-sm text-ink-muted">{t('homeSidebarRight.error')}</p>

  return (
    <aside aria-label={t('homeSidebarRight.label')} className="flex flex-col gap-3 pb-8 pl-3 pr-6 pt-6">
      <Block title={t('homeSidebarRight.topTitle')} href="/rating">
        {top.isPending ? <ListSkeleton /> : top.isError ? failed : (
          <ol className="flex flex-col">
            {top.data.slice(0, 3).map(({ user, points }, i) => {
              const name = shortName(displayNameOf(user))
              return (
                <li key={user.id} className="flex min-h-11 items-center gap-2.5">
                  <span className="w-3.5 font-mono text-body-sm text-ink-muted">{i + 1}</span>
                  <Link to={`/users/${encodeURIComponent(user.id)}`} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md">
                    <Avatar src={user.avatarUrl ?? undefined} alt={name} size={32} />
                    <span className="min-w-0 flex-1 truncate text-button text-ink">{name}</span>
                  </Link>
                  {user.rank && <RankChip level={user.rank.level} label={rankName(user.rank.level)} size="xs" />}
                  <span className="sr-only">{t('homeSidebarRight.points', { count: points })}</span>
                </li>
              )
            })}
          </ol>
        )}
      </Block>

      <Block title={t('homeSidebarRight.matesTitle')} href="/friends">
        {mates.isPending ? <ListSkeleton /> : mates.isError ? failed : (
          <ul className="flex flex-col">
            {mates.data.slice(0, 2).map(({ user }) => {
              const name = shortName(displayNameOf(user))
              const on = follow.isFollowing(user.id)
              return (
                <li key={user.id} className="flex min-h-12 items-center gap-2.5">
                  <Link to={`/users/${encodeURIComponent(user.id)}`} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md">
                    <Avatar src={user.avatarUrl ?? undefined} alt={name} size={32} />
                    <span className="min-w-0 flex-1 truncate text-button text-ink">{name}</span>
                  </Link>
                  <button
                    type="button"
                    disabled={on || !follow.isReady}
                    onClick={() => follow.follow(user.id)}
                    className={`inline-flex h-8 shrink-0 cursor-pointer items-center rounded-field px-3 text-button transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
                      on ? 'bg-active-bg text-active-ink' : 'bg-primary text-on-primary'
                    }`}
                  >
                    {on ? t('homeSidebarRight.added') : t('homeSidebarRight.follow')}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Block>

      <Block title={t('homeSidebarRight.popularTitle')} href="/routes">
        {routes.isPending ? <ListSkeleton /> : routes.isError ? failed : (
          <ul className="flex flex-col gap-1.5 py-1">
            {routes.data.slice(0, 3).map((route) => (
              <li key={route.id} className="flex items-center gap-2.5">
                <PreviewIcon />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-button text-ink">{route.title}</p>
                  {route.rating !== undefined && route.followed !== undefined && (
                    <p className="mt-0.5 flex items-center gap-1 text-caption text-ink-muted">
                      <Star aria-hidden size={12} className="fill-current" />
                      <span aria-label={t('homeSidebarRight.rating', { value: formatRating(route.rating, i18n.language) })}>
                        {formatRating(route.rating, i18n.language)}
                      </span>
                      <span aria-hidden>·</span>
                      <span>{t('homeSidebarRight.followed', { count: route.followed })}</span>
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Block>
    </aside>
  )
}
