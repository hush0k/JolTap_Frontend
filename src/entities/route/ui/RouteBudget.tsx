import { useTranslation } from 'react-i18next'
import { formatMoney } from '../lib/formatRoute'
import type { RouteBudget as RouteBudgetDto } from '../model/types'
import { RouteExpandToggle } from './RouteExpandToggle'

type RouteBudgetProps = {
  budget: RouteBudgetDto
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
        <span className="font-mono text-section-title text-ink">{formatMoney(budget.total, budget.currency)}</span>
        <span className="text-body-sm text-ink-muted">
          {t('route.budgetPerPerson')}{' '}
          <b className="font-mono font-semibold text-ink">{formatMoney(budget.perPerson, budget.currency)}</b>
        </span>
      </section>
      <RouteExpandToggle open={open} onToggle={onToggle} controlsId={controlsId} />
    </div>
  )
}
