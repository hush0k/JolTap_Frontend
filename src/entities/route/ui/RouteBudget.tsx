import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'
import { formatMoney } from '../lib/formatRoute'
import type { RouteBudget as RouteBudgetDto } from '../model/types'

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
    <section className="flex flex-col gap-2 rounded-md bg-surface-soft p-3">
      <h3 className="text-body font-semibold text-ink">{t('route.budgetTitle')}</h3>
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-badge text-ink-muted">{t('route.budgetTotal')}</span>
          <span className="font-mono text-section-title font-semibold text-ink">{formatMoney(budget.total, budget.currency)}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-badge text-ink-muted">{t('route.budgetPerPerson')}</span>
          <span className="font-mono text-body font-semibold text-ink">
            {formatMoney(budget.perPerson, budget.currency)}
          </span>
        </div>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={controlsId}
        onClick={onToggle}
        className="inline-flex h-11 items-center justify-center gap-1.5 rounded-field text-button font-semibold text-ink"
      >
        {open ? t('route.collapse') : t('route.showAll')}
        <ChevronDown aria-hidden className={`size-4 transition motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
      </button>
    </section>
  )
}
