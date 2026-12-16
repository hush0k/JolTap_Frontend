import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type RouteCommentsProps = {
  count: number
  open: boolean
  onToggle: () => void
  // The comments themselves, supplied by a feature
  children?: ReactNode
}

export function RouteComments({ count, open, onToggle, children }: RouteCommentsProps) {
  const { t } = useTranslation('route')
  // The backend does not send a count: without a feature slot and without a count there is nothing to show
  if (count === 0 && !children) return null

  return (
    <section className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="h-11 w-fit rounded-field text-body-sm font-semibold text-ink"
      >
        {open ? t('route.commentsHide') : count > 0 ? t('route.viewComments', { count }) : t('route.commentsOpen')}
      </button>
      {open && children}
    </section>
  )
}
