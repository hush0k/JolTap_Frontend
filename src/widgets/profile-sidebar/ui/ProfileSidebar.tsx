import { Award, Bookmark, Compass, Route, Settings, ShieldCheck, Trophy, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useAchievements, useAchievementsTotal } from '@/entities/achievement'
import { displayNameOf, useCurrentUser, useProfileExtra } from '@/entities/user'
import { useRankName } from '@/shared/lib/rankName'
import { Avatar } from '@/shared/ui/Avatar'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'

type Item = { id: string; to: string; icon: LucideIcon; label: string; value?: string }

// Left column of the profile screen (desktop): who is signed in + profile sections.
// Items without data on the backend yet (archetype, saved) appear only when the mock data is on.
export function ProfileSidebar() {
  const { t } = useTranslation('profileSidebar')
  const rankName = useRankName()
  const { data: user, isPending } = useCurrentUser()
  const { data: extra } = useProfileExtra(user?.id)
  const { data: earned } = useAchievements()
  const { data: total } = useAchievementsTotal()

  const items: Item[] = [
    { id: 'rating', to: '/rating', icon: Trophy, label: t('profileSidebar.rating'), value: extra && t('profileSidebar.place', { place: extra.ratingPlace }) },
    { id: 'ranks', to: '/ranks', icon: ShieldCheck, label: t('profileSidebar.ranks'), value: user?.rank ? rankName(user.rank.level) : undefined },
    {
      id: 'achievements',
      to: '/profile/achievements',
      icon: Award,
      label: t('profileSidebar.achievements'),
      value: earned && total !== undefined ? t('profileSidebar.achievementsCount', { done: earned.length, total }) : undefined,
    },
    ...(extra ? [{ id: 'archetype', to: '/profile', icon: Compass, label: t('profileSidebar.archetype'), value: extra.archetype.name }] : []),
    { id: 'routes', to: '/routes', icon: Route, label: t('profileSidebar.routes'), value: user?.routesCount?.toString() },
    ...(extra ? [{ id: 'saved', to: '/saved', icon: Bookmark, label: t('profileSidebar.saved'), value: String(extra.savedCount) }] : []),
    { id: 'settings', to: '/settings', icon: Settings, label: t('profileSidebar.settings') },
  ]

  return (
    <aside aria-label={t('profileSidebar.label')} className="rounded-md bg-card p-5">
      {isPending || !user ? (
        <SkeletonGroup className="flex items-center gap-3">
          <Skeleton variant="circle" className="size-14" />
          <Skeleton className="h-5 w-32" />
        </SkeletonGroup>
      ) : (
        <div className="flex items-center gap-3 border-b border-hairline pb-4">
          <Avatar src={user.avatarUrl ?? undefined} alt={displayNameOf(user)} size={56} />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-card-title font-bold text-ink">{displayNameOf(user)}</span>
            <span className="truncate text-body-sm text-ink-muted">@{user.username}</span>
          </div>
        </div>
      )}
      <nav aria-label={t('profileSidebar.navLabel')} className="mt-2 flex flex-col">
        {items.map(({ id, to, icon: Icon, label, value }) => (
          <Link
            key={id}
            to={to}
            className="flex h-12 items-center gap-3 rounded-field px-1 text-button text-ink transition hover:bg-surface-soft motion-reduce:transition-none"
          >
            <Icon aria-hidden size={22} strokeWidth={1.8} />
            <span className="flex-1">{label}</span>
            {value && <span className="text-body-sm font-normal text-ink-muted">{value}</span>}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
