import { useQuery } from '@tanstack/react-query'
import { Check, ChevronRight, MapPin, Pencil, Plus, Share2, ShieldCheck, Compass } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useUserPosts } from '@/entities/post'
import { displayNameOf, useCurrentUserId, useFollow, usePendingAvatar, useProfileExtra, useProfileUser, useRetryAvatarUpload } from '@/entities/user'
import type { UserDto } from '@/entities/user'
import { getCityName } from '@/shared/api'
import { env } from '@/shared/config'
import { useRankName } from '@/shared/lib/rankName'
import { MAX_RANK_LEVEL } from '@/shared/lib/rankScale'
import { Alert } from '@/shared/ui/Alert'
import { Avatar } from '@/shared/ui/Avatar'
import { Button } from '@/shared/ui/Button'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'

const MAX_LEVEL = MAX_RANK_LEVEL

function RankCard({ user }: { user: UserDto }) {
  const { t } = useTranslation('profileHeader')
  const rankName = useRankName()
  const { data: extra } = useProfileExtra(user.id)
  const { data: myId } = useCurrentUserId()
  const { rank, rankProgress } = user
  if (!rank && !extra) return null

  const rankRow = rank && (
    <>
    <span aria-hidden className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-active-bg text-primary">
      <ShieldCheck size={24} />
    </span>
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate text-card-title font-bold text-ink">{rankName(rank.level)}</span>
        <span className="font-mono text-caption tracking-wider text-ink-muted">
          {t('profileHeader.level', { level: rank.level, max: MAX_LEVEL })}
        </span>
      </div>
      {rankProgress ? (
        <>
          <ProgressBar value={rankProgress.points} max={rankProgress.nextLevelPoints} aria-label={t('profileHeader.progress')} />
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-caption tracking-wider text-ink">
              {t('profileHeader.points', { xp: rankProgress.points, next: rankProgress.nextLevelPoints })}
            </span>
            <span className="text-counter text-ink-muted">
              {t('profileHeader.untilRank', {
                name: rankName(Math.min(MAX_LEVEL, rank.level + 1)),
                xp: rankProgress.nextLevelPoints - rankProgress.points,
              })}
            </span>
          </div>
        </>
      ) : (
        <span className="text-counter text-ink-muted">{t('profileHeader.maxLevel')}</span>
      )}
    </div>
    </>
  )
  // The ranks screen shows the signed-in user's ranks, so only their own rank row links there
  const rowClass = 'flex items-center gap-4'

  return (
    <section className="col-span-2 flex w-full flex-col gap-4 rounded-md border border-hairline p-5">
      {rank && (
        user.id === myId ? (
          <Link to="/ranks" className={`${rowClass} rounded-field transition hover:bg-surface-soft motion-reduce:transition-none`}>
            {rankRow}
            <ChevronRight aria-hidden size={20} className="shrink-0 text-ink-muted" />
          </Link>
        ) : (
          <div className={rowClass}>{rankRow}</div>
        )
      )}
      {extra && (
        <div className={`flex items-center gap-4 ${rank ? 'border-t border-hairline pt-4' : ''}`}>
          <span aria-hidden className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-active-bg text-primary">
            <Compass size={22} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-counter text-ink-muted">{t('profileHeader.archetype')}</span>
            <span className="truncate text-card-title font-bold text-ink">{extra.archetype.name}</span>
          </div>
          <span className="max-w-24 text-right text-counter text-ink-muted">{extra.archetype.hint}</span>
        </div>
      )}
    </section>
  )
}

function Stats({ user }: { user: UserDto }) {
  const { t, i18n } = useTranslation('profileHeader')
  const posts = useUserPosts(user.id)
  // Publications are routes and posts together; shown once both counts are known
  const publications = posts.data ? (user.routesCount ?? 0) + posts.data.length : null
  const format = new Intl.NumberFormat(i18n.language)
  const items = [
    { key: 'publications', value: publications },
    { key: 'followers', value: user.followersCount },
    { key: 'following', value: user.followingCount },
  ] as const
  return (
    <dl className="col-start-2 row-start-1 grid grid-cols-3 gap-1 text-center lg:gap-2 lg:rounded-md lg:border lg:border-hairline lg:p-4">
      {items.map(({ key, value }) => (
        <div key={key} className="flex flex-col gap-0.5">
          <dd className="order-first text-card-title font-bold text-ink lg:text-page-title">{value === null ? '—' : format.format(value)}</dd>
          <dt className="text-counter text-ink-muted">{t(`profileHeader.${key}`)}</dt>
        </div>
      ))}
    </dl>
  )
}

// Name, place, bio and actions of a user (the signed-in one when no id is passed), with the stats and rank card on the right.
// The bio and archetype are not on the backend yet: they show only with mock data.
export function ProfileHeader({ userId }: { userId?: string }) {
  const { t, i18n } = useTranslation('profileHeader')
  const isOwn = !userId
  const { data: user, isPending } = useProfileUser(userId)
  const { data: extra } = useProfileExtra(user?.id)
  const { data: city } = useQuery({
    queryKey: ['city-name', user?.cityId, i18n.language],
    queryFn: () => getCityName(user?.cityId as string, i18n.language),
    enabled: Boolean(user?.cityId),
  })
  const [copied, setCopied] = useState(false)
  const follow = useFollow()
  const pendingAvatar = usePendingAvatar()
  const retryAvatar = useRetryAvatarUpload()

  const share = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isPending || !user) {
    return (
      <SkeletonGroup className="flex gap-6 rounded-none bg-card lg:rounded-lg p-6">
        <Skeleton variant="circle" className="size-24 lg:size-38" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-32" />
        </div>
      </SkeletonGroup>
    )
  }

  const name = displayNameOf(user)
  const following = follow.isFollowing(user.id)
  const avatarFailed = isOwn && pendingAvatar !== null
  return (
    <>
    {avatarFailed && (
      <div className="mb-3 flex flex-col gap-3">
        <Alert title={t('profileHeader.avatarFailedTitle')} text={t('profileHeader.avatarFailedText')} />
        <Button
          variant="outline"
          size="sm"
          fit="fit"
          className="self-start"
          disabled={retryAvatar.isPending}
          onClick={() => retryAvatar.mutate()}
        >
          {retryAvatar.isPending ? t('profileHeader.avatarRetrying') : t('profileHeader.avatarRetry')}
        </Button>
      </div>
    )}
    {/* Mobile: avatar and stats in one row, info and buttons below (the wrappers are `contents` so they join the grid); from lg two columns */}
    <section
      className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-4 rounded-none bg-card lg:rounded-lg p-4 lg:flex lg:flex-row lg:items-stretch lg:gap-6 lg:p-6"
      aria-label={t('profileHeader.label')}
    >
      <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:gap-6">
        <div className="lg:hidden">
          <Avatar src={user.avatarUrl ?? undefined} alt={name} size={80} />
        </div>
        <div className="hidden lg:block">
          <Avatar src={user.avatarUrl ?? undefined} alt={name} size={112} className="shrink-0" />
        </div>
        <div className="col-span-2 row-start-2 flex min-w-0 flex-1 flex-col gap-2">
          <div>
            <h1 className="truncate text-page-title font-bold text-ink">{name}</h1>
            <p className="text-body text-ink-muted">@{user.username}</p>
          </div>
          {city && (
            <p className="flex items-center gap-1.5 text-body-sm text-ink-muted">
              <MapPin aria-hidden size={14} />
              {city}
            </p>
          )}
          {extra?.bio && <p className="text-body text-ink">{extra.bio}</p>}
          <div className="mt-1 flex gap-2 lg:flex-wrap">
            {!isOwn && (
              <Button
                size="sm"
                fit="fit"
                className="flex-1 lg:flex-none"
                disabled={following || !follow.isReady}
                variant={following ? 'outline' : 'primary'}
                onClick={() => follow.follow(user.id)}
                iconLeft={following ? <Check aria-hidden size={16} /> : <Plus aria-hidden size={16} />}
              >
                {following ? t('profileHeader.followingNow') : t('profileHeader.follow')}
              </Button>
            )}
            {isOwn && env.useMocks && (
              <Button variant="outline" size="sm" fit="fit" className="flex-1 lg:flex-none" iconLeft={<Pencil aria-hidden size={16} />}>
                {t('profileHeader.edit')}
              </Button>
            )}
            <Button variant="outline" size="sm" fit="fit" className="flex-1 lg:flex-none" onClick={share} iconLeft={<Share2 aria-hidden size={16} />}>
              {copied ? t('profileHeader.copied') : t('profileHeader.share')}
            </Button>
          </div>
        </div>
      </div>
      <div className="contents lg:flex lg:w-90 lg:shrink-0 lg:flex-col lg:gap-4">
        <Stats user={user} />
        <RankCard user={user} />
      </div>
    </section>
    </>
  )
}
