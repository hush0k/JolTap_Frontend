import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import type { RouteBudget, RouteSummaryDto } from '../model/types'
import { getRouteBudget } from './getRoutes'
import { routeKeys } from './routeKeys'

// The budget of a route whose list entry has no expenses; loads once `enabled` (the card is expanded)
export function useRouteBudget(route: RouteSummaryDto, enabled: boolean): { budget: RouteBudget | null; loading: boolean } {
  const { t, i18n } = useTranslation('route')
  const deferred = route.budgetDeferred === true
  const { data, isPending } = useQuery({
    queryKey: routeKeys.budget(route.id, i18n.language),
    queryFn: () =>
      getRouteBudget(route.id, route.participants, {
        lodging: t('route.categoryLodging'),
        transport: t('route.categoryTransport'),
        food: t('route.categoryFood'),
        tickets: t('route.categoryTickets'),
        other: t('route.categoryOther'),
      }),
    enabled: deferred && enabled,
  })
  if (!deferred) return { budget: route.budget, loading: false }
  return { budget: data ?? null, loading: enabled && isPending }
}
