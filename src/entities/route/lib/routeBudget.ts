import type {
  RouteBudget,
  RouteBudgetCategory,
  RouteBudgetItem,
  RouteBudgetLink,
  RouteExpenseKind,
  RouteParts,
} from '../model/types'

// Ids the UI knows (icon and colour per category)
export const BUDGET_CATEGORY_IDS = ['lodging', 'transport', 'food', 'tickets', 'other'] as const
export type BudgetCategoryId = (typeof BUDGET_CATEGORY_IDS)[number]

const ACCOMMODATION: Record<string, RouteExpenseKind> = {
  APARTMENT: 'apartment', VILLA: 'apartment',
  COTTAGE: 'cottage', FARM_STAY: 'cottage', GUEST_HOUSE: 'cottage', BED_AND_BREAKFAST: 'cottage',
  HOSTEL: 'hostel', CAPSULE_HOTEL: 'hostel',
  CAMPING: 'camping', GLAMPING: 'camping', MOUNTAIN_HUT: 'camping', YURT: 'camping', RECREATION_BASE: 'camping',
}
const TRANSPORT: Record<string, RouteExpenseKind> = {
  PLANE: 'plane', HELICOPTER: 'plane', TRAIN: 'train', INTERCITY_BUS: 'bus', CITY_BUS: 'bus',
  TAXI: 'taxi', CARPOOL: 'taxi', CAR_RENTAL: 'rent',
}
const OTHER: Record<string, RouteExpenseKind> = { SHOPPING: 'cart', SOUVENIRS: 'gift', COMMUNICATION: 'phone' }

// Only http(s) links are kept: the value comes from user input
function toLinks(website: string | null, phone: string | null): RouteBudgetLink[] {
  const links: RouteBudgetLink[] = []
  if (website?.trim()) {
    try {
      const url = new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`)
      if (url.protocol === 'http:' || url.protocol === 'https:') links.push({ title: url.hostname, url: url.href })
    } catch {
      // not a valid address: skip the link
    }
  }
  if (phone?.trim()) links.push({ title: phone.trim(), url: `tel:${phone.replace(/[^\d+]/g, '')}` })
  return links
}

type Entry = { category: BudgetCategoryId; currency: string | null; item: RouteBudgetItem }

type Common = { id: string; name: string; website: string | null; phoneNumber: string | null; description: string | null; price: number | null; currency: string | null }

const entry = (
  category: BudgetCategoryId,
  e: Common,
  extra: { expenseKind: RouteExpenseKind; amount?: number | null; lines?: (string | null)[]; rating?: number | null; calc?: string | null },
): Entry => ({
  category,
  currency: e.currency,
  item: {
    id: e.id,
    expenseKind: extra.expenseKind,
    title: e.name,
    kind: 'fixed',
    lines: [...(extra.lines ?? []), e.description].filter((line): line is string => Boolean(line?.trim())),
    calc: extra.calc ?? null,
    rating: extra.rating ?? null,
    links: toLinks(e.website, e.phoneNumber),
    amount: extra.amount ?? e.price ?? 0,
  },
})

function entries(parts: RouteParts): Entry[] {
  return [
    ...parts.apartments.map((e) => entry('lodging', e, { expenseKind: ACCOMMODATION[e.accommodationType ?? ''] ?? 'hotel' })),
    ...parts.transportations.map((e) => entry('transport', e, { expenseKind: TRANSPORT[e.transportType ?? ''] ?? 'car' })),
    ...parts.foods.map((e) => entry('food', e, { expenseKind: 'food', lines: [e.food], rating: e.rating })),
    ...parts.tickets.map((e) =>
      entry('tickets', e, {
        expenseKind: 'ticket',
        amount: e.totalPrice ?? e.price,
        calc: e.quantity && e.quantity > 1 && e.price ? `${e.quantity} x ${e.price}` : null,
      }),
    ),
    ...parts.others.map((e) => entry('other', e, { expenseKind: OTHER[e.otherExpenseType ?? ''] ?? 'gear' })),
  ]
}

// The budget has a single currency: the one used most; expenses in other currencies are left out.
// null when the route has no expenses.
export function toBudget(parts: RouteParts, people: number, names: Record<BudgetCategoryId, string>): RouteBudget | null {
  const all = entries(parts)
  if (all.length === 0) return null

  const counts = new Map<string, number>()
  for (const { currency } of all) if (currency) counts.set(currency, (counts.get(currency) ?? 0) + 1)
  const currency = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'KZT'
  const inBudget = all.filter((e) => !e.currency || e.currency === currency)

  const total = inBudget.reduce((sum, e) => sum + e.item.amount, 0)
  const categories: RouteBudgetCategory[] = BUDGET_CATEGORY_IDS.flatMap((id) => {
    const items = inBudget.filter((e) => e.category === id).map((e) => e.item)
    if (items.length === 0) return []
    const sum = items.reduce((acc, item) => acc + item.amount, 0)
    return [{ id, name: names[id], pct: total > 0 ? Math.round((sum / total) * 100) : 0, items }]
  })
  const count = Math.max(people, 1)
  return { total, perPerson: Math.round(total / count), currency, people: count, categories }
}
