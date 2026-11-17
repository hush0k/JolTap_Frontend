import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SlidersHorizontal } from 'lucide-react'
import { FEED_CATEGORIES } from '@/entities/post'
import type { FeedCategory } from '@/entities/post'
import { Button } from '@/shared/ui/Button'
import { Chip } from '@/shared/ui/Chip'
import { CounterBadge } from '@/shared/ui/CounterBadge'
import { Modal } from '@/shared/ui/Modal'
import { useMinWidth } from '../lib/useMinWidth'

type FeedFiltersProps = {
  filters: readonly FeedCategory[]
  onChange: (filters: readonly FeedCategory[]) => void
}

// Tailwind md breakpoint
const MD = 768

export function FeedFilters({ filters, onChange }: FeedFiltersProps) {
  const { t } = useTranslation('feed')
  const [open, setOpen] = useState(false)
  const wide = useMinWidth(MD)
  // Crossing md in either direction closes the popover or the sheet instead of swapping one for the other
  const [prevWide, setPrevWide] = useState(wide)
  if (prevWide !== wide) {
    setPrevWide(wide)
    setOpen(false)
  }
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const popoverId = useId()

  const close = () => setOpen(false)
  const popoverOpen = open && wide

  // Popover: Esc and outside click close it; focus returns to the trigger only on Esc
  useEffect(() => {
    if (!popoverOpen) return
    const trigger = triggerRef.current
    popoverRef.current?.querySelector<HTMLElement>('button')?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      trigger?.focus()
    }
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (!popoverRef.current?.contains(target) && !trigger?.contains(target)) setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [popoverOpen])

  const toggle = (category: FeedCategory) =>
    onChange(filters.includes(category) ? filters.filter((c) => c !== category) : [...filters, category])

  const chips = (
    <div className="flex flex-wrap gap-2">
      {FEED_CATEGORIES.map((category) => (
        <Chip key={category} selected={filters.includes(category)} onClick={() => toggle(category)}>
          {t(`feed.category.${category}`)}
        </Chip>
      ))}
    </div>
  )

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={filters.length > 0 ? t('feed.filtersActive', { count: filters.length }) : t('feed.filters')}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={popoverOpen ? popoverId : undefined}
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-pill text-ink transition hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
      >
        <SlidersHorizontal aria-hidden className="size-5" />
        <CounterBadge count={filters.length} aria-hidden className="absolute right-0.5 top-0.5" />
      </button>

      {popoverOpen && (
        <div
          ref={popoverRef}
          id={popoverId}
          role="dialog"
          aria-label={t('feed.filtersTitle')}
          className="absolute right-0 top-full z-20 mt-2 flex w-85 flex-col gap-3 rounded-md bg-card p-4 text-ink shadow-raised"
        >
          <p className="text-section-title">{t('feed.filtersTitle')}</p>
          {chips}
        </div>
      )}

      {!wide && (
        <Modal open={open} onClose={close} variant="sheet" title={t('feed.filtersTitle')}>
          {chips}
          <Button fit="full" onClick={close}>
            {t('feed.filtersDone')}
          </Button>
        </Modal>
      )}
    </div>
  )
}
