import { Check, ChevronLeft, ChevronRight, Info, Lock } from 'lucide-react'
import { useState, type TouchEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useCurrentUser } from '@/entities/user'
import { useRankName } from '@/shared/lib/rankName'
import { useRankScale } from '@/shared/lib/rankScale'
import { IconButton } from '@/shared/ui/IconButton'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { RankShield, type RankShieldState } from '@/shared/ui/RankShield'
import { Skeleton } from '@/shared/ui/Skeleton'
import { buildSteps, moveIndex, stateOf, type RankStep } from '../lib/ranksCarousel'
import { PointsInfoModal } from './PointsInfoModal'

const SWIPE_PX = 40

function StatusChip({ state }: { state: RankShieldState }) {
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

function Neighbor({ step, current, onSelect }: { step: RankStep; current: number; onSelect: () => void }) {
  const { t } = useTranslation('ranksCarousel')
  const rankName = useRankName()
  const name = rankName(step.level)
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={t('ranksCarousel.goTo', { name })}
      className="hidden flex-col items-center gap-1.5 opacity-60 transition-opacity hover:opacity-100 md:flex"
    >
      <RankShield level={step.level} state={stateOf(step.level, current)} className="w-[68px]" />
      <span className="text-body-sm font-semibold text-ink">{name}</span>
      <span className="font-mono text-caption uppercase tracking-wider text-ink-muted">
        {t('ranksCarousel.points', { points: step.threshold })}
      </span>
    </button>
  )
}

function ProgressCard({ steps, index, current, points }: { steps: RankStep[]; index: number; current: number; points: number }) {
  const { t } = useTranslation('ranksCarousel')
  const rankName = useRankName()
  const step = steps[index]
  const state = stateOf(step.level, current)
  const next = steps[index + 1]
  let title: string
  let right: string
  let value = 1
  let max = 1
  let hint: string
  let progressName = rankName(step.level)
  if (state === 'current') {
    title = t('ranksCarousel.youAreHere')
    if (next) {
      max = next.threshold
      value = points
      right = `${points} / ${max}`
      hint = t('ranksCarousel.untilRank', { name: rankName(next.level), points: Math.max(0, max - points) })
      progressName = rankName(next.level)
    } else {
      right = t('ranksCarousel.pointsTotal', { points })
      hint = t('ranksCarousel.topReached')
    }
  } else if (state === 'open') {
    title = t('ranksCarousel.passed')
    right = t('ranksCarousel.pointsTotal', { points: step.threshold })
    hint = t('ranksCarousel.passedHint')
  } else {
    title = rankName(step.level)
    right = `${points} / ${step.threshold}`
    value = points
    max = step.threshold
    hint = t('ranksCarousel.leftUntil', { name: rankName(step.level), points: Math.max(0, step.threshold - points) })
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

// Ranks screen body: ranks come from GET /api/ranks (thresholds) and the user's points and rank
// from the profile. Carousel of shields (swipe on phones, arrows from md) with the description,
// how to get the rank and the progress card.
export function RanksCarousel() {
  const { t } = useTranslation('ranksCarousel')
  const rankName = useRankName()
  const navigate = useNavigate()
  const scale = useRankScale()
  const { data: user } = useCurrentUser()
  const [picked, setPicked] = useState<number | null>(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const [touchX, setTouchX] = useState<number | null>(null)

  const steps = buildSteps(scale.data ?? [])
  const points = user?.points ?? 0
  // 0 = no rank yet (below the first threshold): the carousel starts at the first rank
  const current = user?.rank?.level ?? 0
  const index = Math.min(picked ?? Math.max(current - 1, 0), Math.max(steps.length - 1, 0))
  const step = steps[index]
  const go = (delta: number) => setPicked(moveIndex(index, delta, steps.length))

  const onTouchEnd = (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - (touchX ?? e.changedTouches[0].clientX)
    setTouchX(null)
    if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1)
  }

  const header = (
    <header className="flex h-14 items-center justify-between md:h-20">
      <div className="flex items-center gap-1">
        <IconButton icon={ChevronLeft} variant="text" aria-label={t('ranksCarousel.back')} onClick={() => navigate(-1)} />
        <h1 className="text-section-title font-semibold text-ink">{t('ranksCarousel.title')}</h1>
      </div>
      <IconButton icon={Info} variant="text" aria-label={t('ranksCarousel.info')} onClick={() => setInfoOpen(true)} />
    </header>
  )

  if (!step) {
    return (
      <div className="mx-auto flex w-full max-w-[1100px] flex-col px-4 md:px-8">
        {header}
        {scale.isPending ? (
          <Skeleton className="mx-auto mt-6 h-72 w-full max-w-[500px]" />
        ) : (
          <p className="mt-10 text-center text-body text-ink-muted">{t('ranksCarousel.empty')}</p>
        )}
      </div>
    )
  }

  const state = stateOf(step.level, current)
  const prevStep = steps[index - 1]
  const nextStep = steps[index + 1]

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col px-4 pb-8 md:px-8">
      {header}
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
            {prevStep ? <Neighbor step={prevStep} current={current} onSelect={() => go(-1)} /> : null}
          </div>
          <RankShield level={step.level} state={state} className="mx-10 mt-6 w-[106px] md:mx-20 md:w-[140px]" />
          <div className="hidden w-[120px] justify-center pt-6 md:flex">
            {nextStep ? <Neighbor step={nextStep} current={current} onSelect={() => go(1)} /> : null}
          </div>
          <span className="absolute left-0 top-16 hidden md:block">
            <IconButton
              icon={ChevronLeft}
              variant="bordered"
              shape="round"
              aria-label={t('ranksCarousel.prev')}
              disabled={!prevStep}
              onClick={() => go(-1)}
            />
          </span>
          <span className="absolute right-0 top-16 hidden md:block">
            <IconButton
              icon={ChevronRight}
              variant="bordered"
              shape="round"
              aria-label={t('ranksCarousel.next')}
              disabled={!nextStep}
              onClick={() => go(1)}
            />
          </span>
        </div>

        <div className="relative flex max-w-[500px] flex-col items-center gap-2 text-center">
          <StatusChip state={state} />
          <h2 className="text-display font-semibold text-ink">{rankName(step.level)}</h2>
          <p className="font-mono text-caption uppercase tracking-wider text-ink-muted">
            {t('ranksCarousel.rankOf', { level: step.level, max: steps.length })} ·{' '}
            {t('ranksCarousel.points', { points: step.threshold })}
          </p>
          <p className="text-body text-ink">{t(`ranksCarousel.descriptions.${step.level}`)}</p>
          <div className="w-full rounded-md border border-hairline bg-card p-3 text-left">
            <p className="font-mono text-caption uppercase tracking-wider text-ink-muted">{t('ranksCarousel.howTo')}</p>
            <p className="text-body-sm text-ink">{t('ranksCarousel.howToText', { points: step.threshold })}</p>
          </div>
        </div>

        <div className="flex items-center" role="group" aria-label={t('ranksCarousel.title')}>
          {steps.map((s, i) => (
            <button
              key={s.level}
              type="button"
              aria-label={t('ranksCarousel.goTo', { name: rankName(s.level) })}
              aria-current={i === index}
              onClick={() => setPicked(i)}
              className="flex h-6 items-center px-1.5"
            >
              <span className={`h-1.5 rounded-pill ${i === index ? 'w-5 bg-primary' : 'w-1.5 bg-ink-muted/40'}`} />
            </button>
          ))}
        </div>

        <ProgressCard steps={steps} index={index} current={current} points={points} />
      </div>
      <PointsInfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
    </div>
  )
}
