import { useTranslation } from 'react-i18next'
import type { FeedCategory } from '@/entities/post'
import { Button } from '@/shared/ui/Button'

type ActiveFiltersBarProps = {
  filters: readonly FeedCategory[]
  onReset: () => void
}

export function ActiveFiltersBar({ filters, onReset }: ActiveFiltersBarProps) {
  const { t } = useTranslation('feed')
  if (filters.length === 0) return null
  return (
    <div className="flex items-center gap-2 px-4 md:px-0 text-body-sm text-ink-muted">
      <p className="min-w-0 flex-1">
        <span>{t('feed.activeFilters')}</span>{' '}
        <span className="font-semibold text-ink">{filters.map((c) => t(`feed.category.${c}`)).join(', ')}</span>
      </p>
      <Button variant="text" size="sm" onClick={onReset}>
        {t('feed.reset')}
      </Button>
    </div>
  )
}
