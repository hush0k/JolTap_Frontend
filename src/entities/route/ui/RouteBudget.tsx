import { useTranslation } from 'react-i18next'
import { formatMoney } from '../lib/formatRoute'
import type { RouteBudget as RouteBudgetDto } from '../model/types'
import { RouteExpandToggle } from './RouteExpandToggle'

const DASH = '—'

type RouteBudgetProps = {
  // null while the expenses are not loaded yet: dashes are shown
  budget: RouteBudgetDto | null
  open: boolean
  onToggle: () => void
  controlsId: string
}

// Summary only; the full breakdown lives in the expanded block
export function RouteBudget({ budget, open, onToggle, controlsId }: RouteBudgetProps) {
  const { t } = useTranslation('route')
  return (
    <div className="flex flex-col">
      <section className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 border-t border-hairline pt-3.5">
        <h3 className="text-section-title text-ink">{t('route.budgetTitle')}</h3>
        <span className="font-mono text-card-title text-ink">{budget ? formatMoney(budget.total, budget.currency) : DASH}</span>
        <span className="text-body-sm text-ink-muted">
          {t('route.budgetPerPerson')}{' '}
          <b className="font-mono font-semibold text-ink">{budget ? formatMoney(budget.perPerson, budget.currency) : DASH}</b>
        </span>
      </section>
      <RouteExpandToggle open={open} onToggle={onToggle} controlsId={controlsId} />
    </div>
  )
}
