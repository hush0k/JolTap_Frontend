import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ProfileOverviewDto } from '@/entities/user'
import { Select } from '@/shared/ui/Select'

const MAX_DAYS = 31

export function ActivityCard({ activity }: { activity: ProfileOverviewDto['activity'] }) {
  const { t, i18n } = useTranslation('profileOverview')
  const [year, setYear] = useState(activity[0]?.year)
  const current = activity.find((a) => a.year === year) ?? activity[0]
  if (!current) return null
  const total = current.daysByMonth.reduce((sum, d) => sum + d, 0)
  const month = new Intl.DateTimeFormat(i18n.language, { month: 'short' })

  return (
    <section aria-labelledby="overview-activity" className="flex flex-col gap-4 rounded-lg bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 id="overview-activity" className="text-caption uppercase tracking-widest text-ink-muted">
          {t('profileOverview.activityTitle')}
        </h2>
        <Select
          aria-label={t('profileOverview.year')}
          value={String(current.year)}
          onChange={(e) => setYear(Number(e.target.value))}
          options={activity.map((a) => ({ value: String(a.year), label: String(a.year) }))}
          className="w-28"
        />
      </div>
      <p className="flex items-baseline gap-2">
        <span className="font-mono text-display font-semibold text-ink">{total}</span>
        <span className="text-body-sm text-ink-muted">{t('profileOverview.daysInYear', { count: total, year: current.year })}</span>
      </p>
      <ol className="grid h-32 grid-cols-12 items-end gap-1.5">
        {current.daysByMonth.map((days, i) => (
          <li key={i} className="flex h-full flex-col items-center justify-end gap-1.5">
            <span
              role="img"
              aria-label={t('profileOverview.monthDays', { month: month.format(new Date(2000, i, 1)), count: days })}
              className={`w-full rounded-xs ${days > 0 ? 'bg-primary' : 'bg-surface-soft'}`}
              style={{ height: `${Math.max(4, (days / MAX_DAYS) * 100)}%` }}
            />
            <span aria-hidden className="text-caption text-ink-muted">{month.format(new Date(2000, i, 1))}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
