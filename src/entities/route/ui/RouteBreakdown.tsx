import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Backpack, BedDouble, Building2, Bus, Car, CarTaxiFront, ChevronUp, ExternalLink, Gift, Hotel, House, KeyRound,
  Link, Phone, Plane, ShoppingCart, Star, Tent, Ticket, TrainFront, Utensils, Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { formatMoney, formatRating } from '../lib/formatRoute'
import type { RouteBudget, RouteBudgetCategory, RouteBudgetItem, RouteExpenseKind } from '../model/types'

const SEGMENT_COLORS = ['bg-forest-700', 'bg-mustard-400', 'bg-burgundy-500', 'bg-indigo-800', 'bg-indigo-100']

const KIND_KEYS = {
  fixed: 'route.kindFixed',
  perPerson: 'route.kindPerPerson',
  perDay: 'route.kindPerDay',
  estimate: 'route.kindEstimate',
} as const

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  lodging: BedDouble,
  transport: Car,
  food: Utensils,
  tickets: Ticket,
  other: Wallet,
}

const EXPENSE_ICONS: Record<RouteExpenseKind, LucideIcon> = {
  car: Car, taxi: CarTaxiFront, rent: KeyRound, plane: Plane, train: TrainFront, bus: Bus,
  hotel: Hotel, apartment: Building2, cottage: House, hostel: BedDouble, camping: Tent,
  food: Utensils, ticket: Ticket, gear: Backpack, gift: Gift, link: Link, phone: Phone, cart: ShoppingCart,
}

const EXPENSE_KEYS = {
  car: 'route.expenseCar', taxi: 'route.expenseTaxi', rent: 'route.expenseRent', plane: 'route.expensePlane',
  train: 'route.expenseTrain', bus: 'route.expenseBus', hotel: 'route.expenseHotel', apartment: 'route.expenseApartment',
  cottage: 'route.expenseCottage', hostel: 'route.expenseHostel', camping: 'route.expenseCamping',
  food: 'route.expenseFood', ticket: 'route.expenseTicket', gear: 'route.expenseGear', gift: 'route.expenseGift',
  link: 'route.expenseLink', phone: 'route.expensePhone', cart: 'route.expenseCart',
} as const satisfies Record<RouteExpenseKind, string>

// Per-category icon background and icon color (tokens only)
// Known categories: lodging green, transport dark blue, food yellow, tickets and fees brown, other gray (always last)
const CATEGORY_ICON_COLORS: Record<string, string> = {
  lodging: 'bg-primary text-on-primary',
  transport: 'bg-indigo-800 text-on-primary',
  food: 'bg-mustard-400 text-on-accent',
  tickets: 'bg-burgundy-500 text-on-primary',
  other: 'bg-ink-muted text-on-primary',
}
const DEFAULT_ICON_COLOR = 'bg-ink-muted text-on-primary'

// "other" always goes last, the rest keep server order
const normKey = (v: unknown) => String(v ?? '').trim().toLowerCase()

const sortCategories = (list: RouteBudgetCategory[]) =>
  [...list].sort((a, b) => Number(normKey(a.id) === 'other') - Number(normKey(b.id) === 'other'))

function IconSquare({ icon: Icon, className = '', iconClass = 'size-5' }: { icon: LucideIcon; className?: string; iconClass?: string }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-md ${className.includes('bg-') ? '' : 'bg-surface-soft text-ink'} ${className}`}>
      <Icon className={iconClass} strokeWidth={1.8} />
    </span>
  )
}

function BudgetItem({ item, currency, iconColor }: { item: RouteBudgetItem; currency: string; iconColor: string }) {
  const { t, i18n } = useTranslation('route')
  // Server may send a kind we do not know yet: fall back to a neutral icon and no label
  const kind = normKey(item.expenseKind) as RouteExpenseKind
  const KindIcon = EXPENSE_ICONS[kind] ?? Wallet
  const kindKey: (typeof EXPENSE_KEYS)[RouteExpenseKind] | undefined = EXPENSE_KEYS[kind]
  return (
    <li className="flex gap-3 border-t border-hairline py-3 first:border-t-0">
      <IconSquare icon={KindIcon} className={`size-10 ${iconColor}`} iconClass="size-[22px]" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-body font-semibold text-ink">{item.title}</span>
            <span className="inline-flex h-[22px] items-center gap-1 rounded-sm bg-active-bg px-2 text-badge font-semibold text-active-ink">
              <KindIcon aria-hidden className="size-3.5" strokeWidth={1.8} />
              {kindKey ? t(kindKey) : null}
            </span>
            <span className="text-badge text-ink-muted">{t(KIND_KEYS[item.kind])}</span>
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
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-body-sm font-semibold text-ink underline">
                  <ExternalLink aria-hidden className="size-4 shrink-0" strokeWidth={1.8} />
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
  const [open, setOpen] = useState(true)
  const listId = useId()
  const sum = category.items.reduce((acc, item) => acc + item.amount, 0)
  const catKey = normKey(category.id)
  const icon = CATEGORY_ICONS[catKey] ?? Wallet
  const iconColor = CATEGORY_ICON_COLORS[catKey] ?? DEFAULT_ICON_COLOR
  return (
    <section aria-label={category.name} className="overflow-hidden rounded-md border border-hairline">
      <h4>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-3 bg-surface-soft px-3 py-3 text-left transition-colors hover:bg-hairline"
        >
          <IconSquare icon={icon} className={`size-10 ${iconColor}`} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-body font-semibold text-ink">{category.name}</span>
            <span className="text-badge font-normal text-ink-muted">{t('route.itemsCount', { count: category.items.length })}</span>
          </span>
          <span className="font-mono text-body-sm font-semibold text-ink">{formatMoney(sum, currency)}</span>
          <ChevronUp aria-hidden className={`size-4 shrink-0 text-ink-muted transition-transform ${open ? '' : 'rotate-180'}`} />
        </button>
      </h4>
      <ul id={listId} hidden={!open} className="border-t border-hairline px-3">
        {category.items.map((item) => (
          <BudgetItem key={item.id} item={item} currency={currency} iconColor={iconColor} />
        ))}
      </ul>
    </section>
  )
}

// Full budget: total, people and days, share bar with a two-column legend, collapsible categories
export function RouteBreakdown({ budget, days }: { budget: RouteBudget; days?: number }) {
  const { t } = useTranslation('route')
  const categories = sortCategories(budget.categories)
  const sharesLabel = `${t('route.budgetShares')}: ${categories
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
        {categories.map((c, i) => (
          <span key={c.id} className={SEGMENT_COLORS[i % SEGMENT_COLORS.length]} style={{ width: `${c.pct}%` }} />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
        {categories.map((c, i) => (
          <li key={c.id} className="flex items-center gap-2 text-body-sm text-ink">
            <span aria-hidden className={`size-2.5 shrink-0 rounded-pill ${SEGMENT_COLORS[i % SEGMENT_COLORS.length]}`} />
            <span className="flex-1">{c.name}</span>
            <span className="font-mono text-num">{t('route.percent', { pct: c.pct })}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2">
        {categories.map((c) => (
          <Category key={c.id} category={c} currency={budget.currency} />
        ))}
      </div>
      <p className="flex items-baseline justify-between gap-3 border-t border-hairline pt-3 text-section-title text-ink">
        <span>{t('route.budgetTotal')}</span>
        <span className="font-mono">{formatMoney(budget.total, budget.currency)}</span>
      </p>
    </section>
  )
}
