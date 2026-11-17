import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { IconButton } from '@/shared/ui/IconButton'
import type { RoutePhoto } from '../model/types'

type RouteLightboxProps = {
  photos: RoutePhoto[]
  index: number
  onIndexChange: (index: number) => void
  onClose: () => void
}

export function RouteLightbox({ photos, index, onIndexChange, onClose }: RouteLightboxProps) {
  const { t } = useTranslation('route')
  const { t: tc } = useTranslation('common')
  const closeRef = useRef<HTMLDivElement>(null)
  const photo = photos[index]
  const many = photos.length > 1
  const go = (step: number) => onIndexChange((index + step + photos.length) % photos.length)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    return () => previous?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'Tab') {
        // Keep focus cycling inside the dialog
        const root = closeRef.current
        if (!root) return
        const items = Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled])'))
        if (items.length === 0) {
          e.preventDefault()
          return
        }
        const first = items[0]
        const last = items[items.length - 1]
        const active = document.activeElement
        if (e.shiftKey && (active === first || active === root || !root.contains(active))) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && (active === last || !root.contains(active))) {
          e.preventDefault()
          first.focus()
        }
      }
      else if (many && e.key === 'ArrowRight') go(1)
      else if (many && e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (!photo) return null
  const caption = t('route.photoAlt', { index: index + 1, total: photos.length })

  return createPortal(
    <div ref={closeRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t('route.lightboxLabel')} className="fixed inset-0 z-50 flex flex-col bg-scrim outline-none">
      <div className="flex items-center justify-between gap-2 p-2">
        <span className="px-2 text-body-sm text-on-scrim">{caption}</span>
        <IconButton icon={X} tone="onScrim" aria-label={tc('ui.close')} onClick={onClose} />
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center gap-1 px-2 pb-4">
        {many && <IconButton icon={ChevronLeft} tone="onScrim" aria-label={t('route.lightboxPrev')} onClick={() => go(-1)} />}
        <img src={photo.url} alt={photo.alt ?? caption} className="max-h-full min-w-0 flex-1 object-contain" />
        {many && <IconButton icon={ChevronRight} tone="onScrim" aria-label={t('route.lightboxNext')} onClick={() => go(1)} />}
      </div>
    </div>,
    document.body,
  )
}
