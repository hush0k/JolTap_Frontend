import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TRANSPORT_TYPES, TRIP_TAGS, useFacets, type TripFilters } from '@/entities/companion-trip'
import { useCountries } from '@/entities/location'
import { groupDigits, parseDigits } from '@/shared/lib'
import { Checkbox } from '@/shared/ui/Checkbox'
import { Chip } from '@/shared/ui/Chip'
import { DatePicker } from '@/shared/ui/DatePicker'
import { Input } from '@/shared/ui/Input'
import { SearchInput } from '@/shared/ui/SearchInput'
import { Tabs } from '@/shared/ui/Tabs'
import { countActive, resetFilters } from '../lib/activeFilters'
import { displayToIso, isoToDisplay } from '../lib/dates'

const COUNTRIES_SHOWN = 5

type Props = { filters: TripFilters; onChange: (filters: TripFilters) => void }

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((value) => value !== item) : [...list, item])

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-hairline pt-5 first:border-t-0 first:pt-0">
      <h3 className="text-button-lg text-ink">{title}</h3>
      {children}
    </section>
  )
}

// Shared by the desktop sidebar and the mobile sheet
export function FiltersPanel({ filters, onChange }: Props) {
  const { t, i18n } = useTranslation('companionsBoard')
  const { t: tc } = useTranslation('companionTrip')
  const countries = useCountries(i18n.language)
  const facets = useFacets(filters)
  const [search, setSearch] = useState('')
  const [all, setAll] = useState(false)
  const set = (patch: Partial<TripFilters>) => onChange({ ...filters, ...patch })

  const countOf = (id: string) => facets.data?.find((facet) => facet.countryId === id)?.count ?? 0
  const matching = (countries.data ?? []).filter((country) => country.name.toLowerCase().includes(search.trim().toLowerCase()))
  const shown = all || search ? matching : matching.slice(0, COUNTRIES_SHOWN)
  const active = countActive(filters)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-section-title font-semibold text-ink">{t('companionsBoard.filters')}</h2>
        <button
          type="button"
          disabled={active === 0}
          onClick={() => onChange(resetFilters(filters))}
          className="rounded-md text-button text-ink-muted enabled:hover:text-ink disabled:text-disabled-ink focus-visible:outline-2 focus-visible:outline-focus-ring"
        >
          {active > 0 ? t('companionsBoard.resetCount', { count: active }) : t('companionsBoard.reset')}
        </button>
      </div>

      <Section title={t('companionsBoard.direction')}>
        <SearchInput
          label={t('companionsBoard.findDirection')}
          placeholder={t('companionsBoard.findDirection')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
        />
        <div className="flex flex-col gap-2">
          {shown.map((country) => (
            <div key={country.id} className="flex items-center justify-between gap-2">
              <Checkbox
                label={country.name}
                checked={filters.countryIds.includes(country.id)}
                onChange={() => set({ countryIds: toggle(filters.countryIds, country.id) })}
              />
              <span className="font-mono text-counter text-ink-muted">{countOf(country.id)}</span>
            </div>
          ))}
        </div>
        {!search && matching.length > COUNTRIES_SHOWN && (
          <button type="button" onClick={() => setAll(!all)} className="self-start rounded-md text-button text-active-ink">
            {all ? t('companionsBoard.showLess') : t('companionsBoard.showAll')}
          </button>
        )}
      </Section>

      <Section title={t('companionsBoard.dates')}>
        <div className="grid grid-cols-1 gap-3">
          <DatePicker reserveHint={false} label={t('companionsBoard.dateFrom')} value={isoToDisplay(filters.dateFrom)} onValueChange={(v) => set({ dateFrom: displayToIso(v) })} />
          <DatePicker reserveHint={false} label={t('companionsBoard.dateTo')} value={isoToDisplay(filters.dateTo)} onValueChange={(v) => set({ dateTo: displayToIso(v) })} />
        </div>
      </Section>

      <Section title={t('companionsBoard.budget')}>
        <div className="grid grid-cols-2 gap-3">
          <Input reserveHint={false} label={t('companionsBoard.budgetFrom')} inputMode="numeric" value={groupDigits(String(filters.budgetMin ?? ''))} onChange={(e) => set({ budgetMin: parseDigits(e.target.value) })} />
          <Input reserveHint={false} label={t('companionsBoard.budgetTo')} inputMode="numeric" value={groupDigits(String(filters.budgetMax ?? ''))} onChange={(e) => set({ budgetMax: parseDigits(e.target.value) })} />
        </div>
      </Section>

      <Section title={t('companionsBoard.seats')}>
        <Tabs
          variant="segment"
          aria-label={t('companionsBoard.seats')}
          value={String(filters.minFreeSeats)}
          onChange={(value) => set({ minFreeSeats: Number(value) })}
          items={[
            { value: '0', label: t('companionsBoard.anySeats') },
            { value: '1', label: '1+' },
            { value: '2', label: '2+' },
            { value: '3', label: '3+' },
          ]}
        />
      </Section>

      <Section title={t('companionsBoard.transport')}>
        <div className="flex flex-wrap gap-2">
          {TRANSPORT_TYPES.map((type) => (
            <Chip key={type} selected={filters.transportTypes.includes(type)} onClick={() => set({ transportTypes: toggle(filters.transportTypes, type) })}>
              {tc(`companionTrip.transport.${type}`)}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title={t('companionsBoard.tags')}>
        <div className="flex flex-wrap gap-2">
          {TRIP_TAGS.map((tag) => (
            <Chip key={tag} selected={filters.tags.includes(tag)} onClick={() => set({ tags: toggle(filters.tags, tag) })}>
              {tc(`companionTrip.tag.${tag}`)}
            </Chip>
          ))}
        </div>
      </Section>
    </div>
  )
}
