import { useState } from 'react'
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
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  if (photos.length === 0) return null
  const shown = photos.slice(0, VISIBLE)
  const extra = photos.length - VISIBLE

  const single = shown.length === 1
  // Single photo: landscape keeps its own ratio, portrait is shown 3:4 and centered
  const isPortrait = !!size && size.w < size.h
  const singleRatio = size && !isPortrait ? size.w / size.h : 3 / 4
  const layout = single
    ? `mx-auto grid-cols-1 ${isPortrait || !size ? 'w-full max-w-[390px]' : 'max-h-[520px]'}`
    : 'h-60 grid-cols-[2fr_1fr] grid-rows-2'

  return (
    <div
      className={`grid gap-1 overflow-hidden rounded-md ${layout}`}
      style={single ? { aspectRatio: singleRatio } : undefined}
    >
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
            onLoad={single ? (e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight }) : undefined}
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
