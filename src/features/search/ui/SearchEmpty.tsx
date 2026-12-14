import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'

function Illustration() {
  return (
    <svg viewBox="0 0 150 100" width="150" height="100" aria-hidden>
      <rect width="150" height="100" rx="14" className="fill-active-bg" />
      <path d="M10 100 L50 40 L80 100Z" className="fill-surface-soft" />
      <path d="M50 100 L92 24 L134 100Z" className="fill-primary" />
      <circle cx="98" cy="48" r="17" className="fill-card stroke-ink" strokeWidth="5" />
      <line x1="110" y1="60" x2="128" y2="78" className="stroke-ink" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function SearchEmpty({ query, onClear }: { query: string; onClear: () => void }) {
  const { t } = useTranslation('search')
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">
      <Illustration />
      <h3 className="text-section-title text-ink">{t('search.emptyTitle', { query })}</h3>
      <p className="max-w-72 text-body-sm text-ink-muted">{t('search.emptyText')}</p>
      <Button variant="outline" fit="fit" onClick={onClear}>
        {t('search.clearQuery')}
      </Button>
    </div>
  )
}
