import { useTranslation } from 'react-i18next'
import { Backpack, BedDouble, Car, ChevronUp, Star, Utensils, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Tag } from '@/shared/ui/Tag'
import { formatMoney, formatRating } from '../lib/formatRoute'
import type { RouteBudget, RouteBudgetCategory, RouteBudgetItem } from '../model/types'

const SEGMENT_COLORS = ['bg-forest-700', 'bg-mustard-400', 'bg-burgundy-500', 'bg-indigo-800', 'bg-indigo-100']

const KIND_KEYS = {
  fixed: 'route.kindFixed',
  perPerson: 'route.kindPerPerson',
  perDay: 'route.kindPerDay',
  estimate: 'route.kindEstimate',
} as const

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  transport: Car,
  lodging: BedDouble,
  food: Utensils,
  gear: Backpack,
}

function IconSquare({ icon: Icon, className = '' }: { icon: LucideIcon; className?: string }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-md bg-surface-soft text-ink ${className}`}>
      <Icon className="size-5" />
    </span>
  )
}

function BudgetItem({ item, currency, icon }: { item: RouteBudgetItem; currency: string; icon: LucideIcon }) {
  const { t, i18n } = useTranslation('route')
  return (
    <li className="flex gap-3 border-t border-hairline py-3 first:border-t-0">
      <IconSquare icon={icon} className="size-10" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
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
            className="inline-flex items-center gap-1.5 text-badge text-ink-muted"
            aria-label={t('route.itemRating', { value: item.rating })}
          >
            <span aria-hidden>{t('route.itemRatingTitle')}</span>
            <span aria-hidden className="flex">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className={`size-3.5 ${n <= Math.round(item.rating ?? 0) ? 'fill-current text-ink' : ''}`} />
              ))}
            </span>
            <span aria-hidden className="font-mono text-num text-ink">{formatRating(item.rating, i18n.language)}</span>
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
      </div>
    </li>
  )
}

function Category({ category, currency }: { category: RouteBudgetCategory; currency: string }) {
  const { t } = useTranslation('route')
  const sum = category.items.reduce((acc, item) => acc + item.amount, 0)
  const icon = CATEGORY_ICONS[category.id] ?? Wallet
  return (
    <section aria-label={category.name} className="rounded-md border border-hairline">
      <div className="flex items-center gap-3 px-3 py-3">
        <IconSquare icon={icon} className="size-10" />
        <div className="flex min-w-0 flex-1 flex-col">
          <h4 className="text-body font-semibold text-ink">{category.name}</h4>
          <p className="text-badge text-ink-muted">{t('route.itemsCount', { count: category.items.length })}</p>
        </div>
        <span className="font-mono text-body-sm font-semibold text-ink">{formatMoney(sum, currency)}</span>
        <ChevronUp aria-hidden className="size-4 shrink-0 text-ink-muted" />
      </div>
      <ul className="border-t border-hairline px-3">
        {category.items.map((item) => (
          <BudgetItem key={item.id} item={item} currency={currency} icon={icon} />
        ))}
      </ul>
    </section>
  )
}

// Full budget: total, people and days, share bar with a two-column legend, always-open categories
export function RouteBreakdown({ budget, days }: { budget: RouteBudget; days?: number }) {
  const { t } = useTranslation('route')
  const sharesLabel = `${t('route.budgetShares')}: ${budget.categories
    .map((c) => `${c.name} ${t('route.percent', { pct: c.pct })}`)
    .join(', ')}`

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-section-title text-ink">{t('route.budgetTitle')}</h3>
      <div className="flex flex-col gap-1">
        <span className="font-mono text-section-title text-ink">{formatMoney(budget.total, budget.currency)}</span>
        <p className="text-body-sm text-ink-muted">
          {t('route.budgetPerPerson')}{' '}
          <b className="font-mono font-semibold text-ink">{formatMoney(budget.perPerson, budget.currency)}</b>
          {' · '}
          {t('route.peopleCount', { count: budget.people })}
          {days !== undefined && <> · {t('route.daysCount', { count: days })}</>}
        </p>
      </div>
      <div role="img" aria-label={sharesLabel} className="flex h-2 overflow-hidden rounded-pill bg-surface-soft">
        {budget.categories.map((c, i) => (
          <span key={c.id} className={SEGMENT_COLORS[i % SEGMENT_COLORS.length]} style={{ width: `${c.pct}%` }} />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
        {budget.categories.map((c, i) => (
          <li key={c.id} className="flex items-center gap-2 text-body-sm text-ink">
            <span aria-hidden className={`size-2.5 shrink-0 rounded-pill ${SEGMENT_COLORS[i % SEGMENT_COLORS.length]}`} />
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
