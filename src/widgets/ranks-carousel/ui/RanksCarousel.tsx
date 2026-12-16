import { Check, ChevronLeft, ChevronRight, Info, Lock } from 'lucide-react'
import { useState, type TouchEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useCurrentUser } from '@/entities/user'
import { IconButton } from '@/shared/ui/IconButton'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { RankShield } from '@/shared/ui/RankShield'
import { levelOfPoints, moveIndex, stateOf } from '../lib/ranksCarousel'
import { MAX_LEVEL, RANK_LEVELS, RANK_THRESHOLDS, type RankLevel, type RankState } from '../model/ranks'
import { PointsInfoModal } from './PointsInfoModal'

const SWIPE_PX = 40

function StatusChip({ state }: { state: RankState }) {
  const { t } = useTranslation('ranksCarousel')
  const look = {
    current: 'bg-primary text-on-primary',
    open: 'bg-active-bg text-active-ink',
    locked: 'border border-hairline text-ink-muted',
  }[state]
  const Icon = state === 'open' ? Check : state === 'locked' ? Lock : null
  return (
    <span className={`inline-flex h-6 items-center gap-1 rounded-pill px-3 text-caption font-semibold ${look}`}>
      {Icon ? <Icon className="size-3" aria-hidden /> : null}
      {t(`ranksCarousel.${state}`)}
    </span>
  )
}

function Neighbor({ level, current, onSelect }: { level: RankLevel; current: RankLevel; onSelect: () => void }) {
  const { t } = useTranslation('ranksCarousel')
  const name = t(`ranksCarousel.names.${level}`)
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={t('ranksCarousel.goTo', { name })}
      className="hidden flex-col items-center gap-1.5 opacity-60 transition-opacity hover:opacity-100 md:flex"
    >
      <RankShield level={level} state={stateOf(level, current)} className="w-[68px]" />
      <span className="text-body-sm font-semibold text-ink">{name}</span>
      <span className="font-mono text-caption uppercase tracking-wider text-ink-muted">
        {t('ranksCarousel.points', { points: RANK_THRESHOLDS[level] })}
      </span>
    </button>
  )
}

function ProgressCard({ level, current, points }: { level: RankLevel; current: RankLevel; points: number }) {
  const { t } = useTranslation('ranksCarousel')
  const state = stateOf(level, current)
  const name = (l: RankLevel) => t(`ranksCarousel.names.${l}`)
  const threshold = RANK_THRESHOLDS[level]
  const next = (level + 1) as RankLevel
  let title: string
  let right: string
  let value: number
  let max: number
  let hint: string
  let progressName = name(level)
  if (state === 'current') {
    title = t('ranksCarousel.youAreHere')
    if (level === MAX_LEVEL) {
      right = t('ranksCarousel.pointsTotal', { points })
      value = max = 1
      hint = t('ranksCarousel.topReached')
    } else {
      max = RANK_THRESHOLDS[next]
      value = points
      right = `${points} / ${max}`
      hint = t('ranksCarousel.untilRank', { name: name(next), points: max - points })
      progressName = name(next)
    }
  } else if (state === 'open') {
    title = t('ranksCarousel.passed')
    right = t('ranksCarousel.pointsTotal', { points: threshold })
    value = max = 1
    hint = t('ranksCarousel.passedHint')
  } else {
    title = name(level)
    right = `${points} / ${threshold}`
    value = points
    max = threshold
    hint = t('ranksCarousel.leftUntil', { name: name(level), points: threshold - points })
  }
  return (
    <div className="flex w-full max-w-[630px] flex-col gap-2 rounded-md bg-card p-4 shadow-soft">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-body-sm font-semibold text-ink">{title}</span>
        <span className="font-mono text-caption font-semibold text-ink">{right}</span>
      </div>
      <ProgressBar
        value={value}
        max={max}
        thick
        tone={state === 'locked' ? 'accent' : 'primary'}
        aria-label={t('ranksCarousel.progressLabel', { name: progressName })}
      />
      <p className="text-counter text-ink-muted">{hint}</p>
    </div>
  )
}

// Ranks screen body: carousel of rank shields (swipe on phones, arrows from md) with the
// description, how to get the rank and the progress card of the user.
export function RanksCarousel() {
  const { t } = useTranslation('ranksCarousel')
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const points = user?.points ?? 0
  const current = levelOfPoints(points)
  const [picked, setPicked] = useState<number | null>(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const [touchX, setTouchX] = useState<number | null>(null)

  const index = picked ?? current - 1
  const level = RANK_LEVELS[index]
  const state = stateOf(level, current)
  const go = (delta: number) => setPicked(moveIndex(index, delta))

  const onTouchEnd = (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - (touchX ?? e.changedTouches[0].clientX)
    setTouchX(null)
    if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1)
  }

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col px-4 pb-8 md:px-8">
      <header className="flex h-14 items-center justify-between md:h-20">
        <div className="flex items-center gap-1">
          <IconButton icon={ChevronLeft} variant="text" aria-label={t('ranksCarousel.back')} onClick={() => navigate(-1)} />
          <h1 className="text-section-title font-semibold text-ink">{t('ranksCarousel.title')}</h1>
        </div>
        <IconButton icon={Info} variant="text" aria-label={t('ranksCarousel.info')} onClick={() => setInfoOpen(true)} />
      </header>

      <div className="relative flex flex-col items-center gap-3">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 size-[320px] -translate-x-1/2 bg-[radial-gradient(closest-side,var(--color-surface-soft),transparent)] md:size-[420px]"
        />
        <div
          className="relative flex w-full items-start justify-center md:justify-between md:px-16"
          onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
          onTouchEnd={onTouchEnd}
        >
          <div className="hidden w-[120px] justify-center pt-6 md:flex">
            {index > 0 ? <Neighbor level={RANK_LEVELS[index - 1]} current={current} onSelect={() => go(-1)} /> : null}
          </div>
          <RankShield level={level} state={state} className="mt-6 w-[106px] md:w-[140px]" />
          <div className="hidden w-[120px] justify-center pt-6 md:flex">
            {index < MAX_LEVEL - 1 ? (
              <Neighbor level={RANK_LEVELS[index + 1]} current={current} onSelect={() => go(1)} />
            ) : null}
          </div>
          <IconButton
            icon={ChevronLeft}
            variant="bordered"
            shape="round"
            aria-label={t('ranksCarousel.prev')}
            disabled={index === 0}
            onClick={() => go(-1)}
            className="absolute left-0 top-16 hidden md:inline-flex"
          />
          <IconButton
            icon={ChevronRight}
            variant="bordered"
            shape="round"
            aria-label={t('ranksCarousel.next')}
            disabled={index === MAX_LEVEL - 1}
            onClick={() => go(1)}
            className="absolute right-0 top-16 hidden md:inline-flex"
          />
        </div>

        <div className="relative flex max-w-[500px] flex-col items-center gap-2 text-center">
          <StatusChip state={state} />
          <h2 className="text-display font-semibold text-ink">{t(`ranksCarousel.names.${level}`)}</h2>
          <p className="font-mono text-caption uppercase tracking-wider text-ink-muted">
            {t('ranksCarousel.rankOf', { level, max: MAX_LEVEL })} ·{' '}
            {level === 1 ? t('ranksCarousel.start') : t('ranksCarousel.points', { points: RANK_THRESHOLDS[level] })}
          </p>
          <p className="text-body text-ink">{t(`ranksCarousel.descriptions.${level}`)}</p>
          <div className="w-full rounded-md border border-hairline bg-card p-3 text-left">
            <p className="font-mono text-caption uppercase tracking-wider text-ink-muted">{t('ranksCarousel.howTo')}</p>
            <p className="text-body-sm text-ink">{t(`ranksCarousel.how.${level}`)}</p>
          </div>
        </div>

        <div className="flex items-center" role="group" aria-label={t('ranksCarousel.title')}>
          {RANK_LEVELS.map((l, i) => (
            <button
              key={l}
              type="button"
              aria-label={t('ranksCarousel.goTo', { name: t(`ranksCarousel.names.${l}`) })}
              aria-current={i === index}
              onClick={() => setPicked(i)}
              className="flex h-6 items-center px-1.5"
            >
              <span className={`h-1.5 rounded-pill ${i === index ? 'w-5 bg-primary' : 'w-1.5 bg-ink-muted/40'}`} />
            </button>
          ))}
        </div>

        <ProgressCard level={level} current={current} points={points} />
      </div>
      <PointsInfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
    </div>
  )
}
