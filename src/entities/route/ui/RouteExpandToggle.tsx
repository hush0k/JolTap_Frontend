import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'

type RouteExpandToggleProps = {
  open: boolean
  onToggle: () => void
  controlsId: string
}

export function RouteExpandToggle({ open, onToggle, controlsId }: RouteExpandToggleProps) {
  const { t } = useTranslation('route')
  return (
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
  )
}
