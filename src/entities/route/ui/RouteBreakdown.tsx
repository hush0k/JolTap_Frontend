import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, Star } from 'lucide-react'
import { Tag } from '@/shared/ui/Tag'
import { formatMoney } from '../lib/formatRoute'
import type { RouteBudget, RouteBudgetCategory, RouteBudgetItem } from '../model/types'

const SEGMENT_COLORS = ['bg-forest-700', 'bg-mustard-400', 'bg-burgundy-500', 'bg-indigo-800', 'bg-indigo-100']

const KIND_KEYS = {
  fixed: 'route.kindFixed',
  perPerson: 'route.kindPerPerson',
  perDay: 'route.kindPerDay',
  estimate: 'route.kindEstimate',
} as const

function BudgetItem({ item, currency }: { item: RouteBudgetItem; currency: string }) {
  const { t } = useTranslation('route')
  return (
    <li className="flex flex-col gap-1.5 border-t border-hairline py-3 first:border-t-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="text-body font-semibold text-ink">{item.title}</span>
          <Tag tone="neutral">{t(KIND_KEYS[item.kind])}</Tag>
        </div>
        <span className="shrink-0 font-mono text-body font-semibold text-ink">{formatMoney(item.amount, currency)}</span>
      </div>
      {item.lines.map((line) => (
        <p key={line} className="text-body-sm text-ink-muted">
          {line}
        </p>
      ))}
      {item.calc && <p className="font-mono text-badge text-ink-muted">{item.calc}</p>}
      {item.rating !== null && (
        <p
          className="inline-flex items-center gap-1 text-badge text-ink-muted"
          aria-label={t('route.itemRating', { value: item.rating })}
        >
          <Star aria-hidden className="size-3.5" />
          <span aria-hidden className="font-mono text-num">{item.rating}</span>
        </p>
      )}
      {item.links.length > 0 && (
        <ul className="flex flex-wrap gap-x-3 gap-y-1">
          {item.links.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="rounded-sm text-body-sm font-semibold text-ink underline">
                {link.title}
              </a>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

function Category({ category, currency }: { category: RouteBudgetCategory; currency: string }) {
  const { t } = useTranslation('route')
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const sum = category.items.reduce((acc, item) => acc + item.amount, 0)
  return (
    <div className="rounded-md border border-hairline">
      <h4>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-11 w-full items-center gap-2 rounded-md px-3 text-left"
        >
          <span className="flex-1 text-body font-semibold text-ink">{category.name}</span>
          <span className="text-badge text-ink-muted">{t('route.percent', { pct: category.pct })}</span>
          <span className="font-mono text-body-sm font-semibold text-ink">{formatMoney(sum, currency)}</span>
          <ChevronDown aria-hidden className={`size-4 shrink-0 transition motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
        </button>
      </h4>
      <div id={panelId} hidden={!open} className="px-3">
        {open && (
          <ul>
            {category.items.map((item) => (
              <BudgetItem key={item.id} item={item} currency={currency} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

// Full budget: people, total, share bar, shares list and category accordions
export function RouteBreakdown({ budget }: { budget: RouteBudget }) {
  const { t } = useTranslation('route')
  const sharesLabel = `${t('route.budgetShares')}: ${budget.categories
    .map((c) => `${c.name} ${t('route.percent', { pct: c.pct })}`)
    .join(', ')}`

  return (
    <section className="flex flex-col gap-3">
      <dl className="flex flex-col gap-1 text-body">
        <div className="flex justify-between gap-3">
          <dt className="text-ink-muted">{t('route.budgetPeople')}</dt>
          <dd className="font-mono font-semibold text-ink">{budget.people}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-muted">{t('route.budgetTotal')}</dt>
          <dd className="font-mono font-semibold text-ink">{formatMoney(budget.total, budget.currency)}</dd>
        </div>
      </dl>
      <h3 className="text-body font-semibold text-ink">{t('route.budgetShares')}</h3>
      <div role="img" aria-label={sharesLabel} className="flex h-2 overflow-hidden rounded-pill bg-surface-soft">
        {budget.categories.map((c, i) => (
          <span key={c.id} className={SEGMENT_COLORS[i % SEGMENT_COLORS.length]} style={{ width: `${c.pct}%` }} />
        ))}
      </div>
      <ul className="flex flex-col gap-1">
        {budget.categories.map((c, i) => (
          <li key={c.id} className="flex items-center gap-2 text-body-sm text-ink">
            <span aria-hidden className={`size-2.5 rounded-pill ${SEGMENT_COLORS[i % SEGMENT_COLORS.length]}`} />
            <span className="flex-1">{c.name}</span>
            <span className="font-mono text-num">{t('route.percent', { pct: c.pct })}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2">
        {budget.categories.map((c) => (
          <Category key={c.id} category={c} currency={budget.currency} />
        ))}
      </div>
      <p className="flex justify-between gap-3 border-t border-hairline pt-3 text-body font-semibold text-ink">
        <span>{t('route.budgetTotal')}</span>
        <span className="font-mono">{formatMoney(budget.total, budget.currency)}</span>
      </p>
    </section>
  )
}
