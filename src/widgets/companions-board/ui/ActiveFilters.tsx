import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { emptyFilters, type TripFilters } from '@/entities/companion-trip'
import { useCountries } from '@/entities/location'
import { formatBudget } from '@/entities/companion-trip'
import { countActive, resetFilters } from '../lib/activeFilters'

type Props = { filters: TripFilters; onChange: (filters: TripFilters) => void }

// "Selected filters" row: one removable pill per value
export function ActiveFilters({ filters, onChange }: Props) {
  const { t, i18n } = useTranslation('companionsBoard')
  const { t: tc } = useTranslation('companionTrip')
  const countries = useCountries(i18n.language)
  if (countActive(filters) === 0) return null

  const pills: { key: string; label: string; clear: () => void }[] = [
    ...filters.countryIds.map((id) => ({
      key: `c-${id}`,
      label: countries.data?.find((country) => country.id === id)?.name ?? id,
      clear: () => onChange({ ...filters, countryIds: filters.countryIds.filter((value) => value !== id) }),
    })),
    ...(filters.dateFrom || filters.dateTo
      ? [{ key: 'dates', label: `${filters.dateFrom || '…'} – ${filters.dateTo || '…'}`, clear: () => onChange({ ...filters, dateFrom: '', dateTo: '' }) }]
      : []),
    ...(filters.budgetMin !== null || filters.budgetMax !== null
      ? [{
          key: 'budget',
          label: filters.budgetMax !== null ? t('companionsBoard.budgetUpTo', { amount: formatBudget(filters.budgetMax).slice(1) }) : t('companionsBoard.budgetFromAmount', { amount: formatBudget(filters.budgetMin ?? 0).slice(1) }),
          clear: () => onChange({ ...filters, budgetMin: emptyFilters.budgetMin, budgetMax: emptyFilters.budgetMax }),
        }]
      : []),
    ...filters.transportTypes.map((type) => ({
      key: `t-${type}`,
      label: tc(`companionTrip.transport.${type}`),
      clear: () => onChange({ ...filters, transportTypes: filters.transportTypes.filter((value) => value !== type) }),
    })),
    ...filters.tags.map((tag) => ({
      key: `g-${tag}`,
      label: tc(`companionTrip.tag.${tag}`),
      clear: () => onChange({ ...filters, tags: filters.tags.filter((value) => value !== tag) }),
    })),
    ...(filters.hasFreeSeats || filters.minFreeSeats > 0
      ? [{ key: 'seats', label: t('companionsBoard.freeSeats'), clear: () => onChange({ ...filters, hasFreeSeats: false, minFreeSeats: 0 }) }]
      : []),
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-counter font-semibold uppercase text-ink-muted">{t('companionsBoard.selected')}</span>
      {pills.map((pill) => (
        <button
          key={pill.key}
          type="button"
          onClick={pill.clear}
          aria-label={t('companionsBoard.removeFilter', { name: pill.label })}
          className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-surface-soft px-3 text-body-sm text-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
        >
          {pill.label}
          <X aria-hidden size={14} />
        </button>
      ))}
      <button type="button" onClick={() => onChange(resetFilters(filters))} className="rounded-md text-button text-ink">
        {t('companionsBoard.clearAll')}
      </button>
    </div>
  )
}
