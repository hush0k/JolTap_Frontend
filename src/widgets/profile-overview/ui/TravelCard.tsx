import { useTranslation } from 'react-i18next'
import type { ProfileOverviewDto } from '@/entities/user'
import { WorldMap } from './WorldMap'

const MAX_CHIPS = 5

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-card-title font-semibold text-ink lg:text-section-title">{value}</span>
      <span className="text-body-sm text-ink-muted">{label}</span>
    </div>
  )
}

export function TravelCard({ data }: { data: ProfileOverviewDto }) {
  const { t, i18n } = useTranslation('profileOverview')
  const number = new Intl.NumberFormat(i18n.language)
  const share = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format((data.countries.length / data.countriesTotal) * 100)
  const shown = data.countries.slice(0, MAX_CHIPS)
  const rest = data.countries.length - shown.length

  return (
    <section aria-labelledby="overview-travel" className="grid gap-6 rounded-lg bg-card p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:p-6">
      <WorldMap visited={data.countries.map((c) => c.code)} label={t('profileOverview.mapLabel')} />
      <div className="flex flex-col gap-4">
        <h2 id="overview-travel" className="text-caption uppercase tracking-widest text-ink-muted">
          {t('profileOverview.travelTitle')}
        </h2>
        <div className="flex items-end gap-3">
          <span className="font-mono text-display-xl font-light text-ink">{data.countries.length}</span>
          <p className="pb-2 text-body-sm text-ink-muted">
            {t('profileOverview.countriesOf', { total: data.countriesTotal })}
            <br />
            {t('profileOverview.worldShare', { percent: share })}
          </p>
        </div>
        <ul className="flex flex-wrap gap-2">
          {shown.map(({ code, name }) => (
            <li key={code} className="inline-flex items-center gap-2 rounded-pill bg-surface-soft py-1.5 pl-1.5 pr-3 text-button text-ink">
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-pill bg-card px-1 font-mono text-caption text-ink-muted">
                {code}
              </span>
              {name}
            </li>
          ))}
          {rest > 0 && (
            <li className="inline-flex items-center gap-2 rounded-pill bg-surface-soft py-1.5 pl-1.5 pr-3 text-button text-ink">
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-pill bg-card px-1 font-mono text-caption text-ink-muted">
                +{rest}
              </span>
              {t('profileOverview.more')}
            </li>
          )}
        </ul>
        <div className="grid grid-cols-3 divide-x divide-hairline border-t border-hairline pt-4">
          <Stat value={number.format(data.kmTotal)} label={t('profileOverview.km')} />
          <div className="pl-4"><Stat value={number.format(data.daysTotal)} label={t('profileOverview.days')} /></div>
          <div className="pl-4"><Stat value={number.format(data.routesTotal)} label={t('profileOverview.routes')} /></div>
        </div>
      </div>
    </section>
  )
}
