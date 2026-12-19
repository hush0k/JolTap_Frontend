import { ArrowUp, Award, ShieldCheck, Trophy, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AchievementBadge, useAchievements } from '@/entities/achievement'
import { useCurrentUser, useProfileEvents } from '@/entities/user'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'
import { buildTimeline, type TimelineItem } from '../lib/buildTimeline'

const STYLE: Record<TimelineItem['kind'], { card: string; icon: string; Icon: LucideIcon }> = {
  rating: { card: 'bg-mustard-100', icon: 'bg-mustard-400 text-ink', Icon: Trophy },
  achievement: { card: 'bg-active-bg', icon: 'bg-primary text-on-primary', Icon: Award },
  rank: { card: 'bg-surface-soft', icon: 'bg-card text-primary', Icon: ShieldCheck },
}

function Entry({ item, month }: { item: TimelineItem; month: string }) {
  const { t } = useTranslation('profileAchievements')
  const { card, icon, Icon } = STYLE[item.kind]
  return (
    <li className="relative flex flex-col gap-2.5 pl-9 lg:pl-12">
      <span aria-hidden className="absolute left-0 top-0 size-6 rounded-full border-2 border-primary bg-card" />
      <p className="flex items-baseline gap-2 text-body-sm text-ink">
        {month}
        <span className="font-mono text-caption uppercase tracking-wider text-ink-muted">
          {t(`profileAchievements.kind.${item.kind}`)}
        </span>
      </p>
      <div className={`flex items-center gap-4 rounded-md p-4 ${card}`}>
        {item.achievement && !item.image ? (
          <AchievementBadge achievementId={item.achievement.id} level={item.achievement.level} size={64} />
        ) : (
          <span aria-hidden className={`inline-flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full ${icon}`}>
            {item.image ? <img src={item.image} alt="" className="size-full object-cover" /> : <Icon size={24} />}
          </span>
        )}
        <div className="flex min-w-0 flex-col items-start gap-1.5">
          <h3 className="text-card-title text-ink">{item.title || t(`profileAchievements.kind.${item.kind}`)}</h3>
          {item.text && <p className="text-body-sm text-ink">{item.text}</p>}
          {item.points ? (
            <span className="inline-flex items-center gap-1 rounded-pill border border-border-strong px-3 py-1 text-counter font-semibold text-ink">
              <ArrowUp aria-hidden size={12} />
              {t('profileAchievements.points', { count: item.points })}
            </span>
          ) : null}
        </div>
      </div>
    </li>
  )
}

// "Achievements" tab: a timeline of earned achievements. Rating and rank events are not on the backend yet (mocks only).
function OwnAchievements() {
  const { t, i18n } = useTranslation('profileAchievements')
  const { data: user } = useCurrentUser()
  const { data: achievements, isPending, isError } = useAchievements()
  const { data: events } = useProfileEvents(user?.id)

  if (isPending) {
    return (
      <SkeletonGroup className="flex flex-col gap-4 rounded-none bg-card lg:rounded-lg p-6">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </SkeletonGroup>
    )
  }
  if (isError) return <p className="rounded-none bg-card lg:rounded-lg p-6 text-body-sm text-ink-muted">{t('profileAchievements.error')}</p>

  const items = buildTimeline(achievements, events ?? [])
  if (items.length === 0) {
    return (
      <div className="rounded-none bg-card lg:rounded-lg p-6">
        <EmptyState title={t('profileAchievements.emptyTitle')} text={t('profileAchievements.emptyText')} />
      </div>
    )
  }

  const format = new Intl.DateTimeFormat(i18n.language, { month: 'long', year: 'numeric' })
  return (
    <section aria-label={t('profileAchievements.label')} className="rounded-none bg-card lg:rounded-lg p-5 lg:p-6">
      <ol className="relative flex flex-col gap-6 before:absolute before:bottom-0 before:left-3 before:top-3 before:w-0.5 before:bg-border-strong before:content-['']">
        {items.map((item) => {
          const month = format.format(new Date(item.date))
          return <Entry key={item.id} item={item} month={month.charAt(0).toUpperCase() + month.slice(1)} />
        })}
      </ol>
    </section>
  )
}

// The backend serves achievements of the signed-in user only (GET /user-achievements), so another user's tab is empty for now
export function ProfileAchievements({ userId }: { userId?: string }) {
  const { t } = useTranslation('profileAchievements')
  if (!userId) return <OwnAchievements />
  return (
    <div className="rounded-none bg-card lg:rounded-lg p-6">
      <EmptyState title={t('profileAchievements.emptyTitle')} text={t('profileAchievements.emptyText')} />
    </div>
  )
}
