import { useTranslation } from 'react-i18next'
import { ImageOff } from 'lucide-react'
import type { RoutePhoto } from '../model/types'

type RouteGalleryProps = {
  photos: RoutePhoto[]
  // Lightbox is wired in a later step
  onOpen?: (index: number) => void
}

const VISIBLE = 3

export function RouteGallery({ photos, onOpen }: RouteGalleryProps) {
  const { t } = useTranslation('route')
  const { t: tc } = useTranslation('common')
  if (photos.length === 0) return null
  const shown = photos.slice(0, VISIBLE)
  const extra = photos.length - VISIBLE

  return (
    <div className={`grid h-60 grid-rows-2 gap-1 overflow-hidden rounded-md ${shown.length > 1 ? 'grid-cols-[2fr_1fr]' : 'grid-cols-1'}`}>
      {shown.map((photo, i) => (
        <button
          key={photo.id}
          type="button"
          aria-label={t('route.openPhoto', { index: i + 1, total: photos.length })}
          onClick={() => onOpen?.(i)}
          className={`relative overflow-hidden bg-surface-soft ${i === 0 && shown.length > 1 ? 'row-span-2' : ''}`}
        >
          <img
            src={photo.url}
            alt={photo.alt ?? t('route.photoAlt', { index: i + 1, total: photos.length })}
            loading="lazy"
            className="size-full object-cover"
          />
          <ImageOff aria-hidden className="absolute inset-0 -z-10 m-auto size-6 text-ink-muted" />
          {i === VISIBLE - 1 && extra > 0 && (
            <span className="absolute inset-0 flex items-center justify-center bg-scrim text-section-title font-semibold text-on-scrim">
              {tc('ui.moreCount', { count: extra })}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
