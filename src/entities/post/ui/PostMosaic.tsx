import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ImageOff } from 'lucide-react'
import type { PostImage } from '../model/types'
import { PostLightbox } from './PostLightbox'

type PostMosaicProps = {
  images: PostImage[]
}

type CellProps = {
  image: PostImage
  index: number
  total: number
  className?: string
  overlay?: number
  onLoadSize?: (width: number, height: number) => void
  onOpen: (index: number) => void
}

function MosaicCell({ image, index, total, className = '', overlay, onLoadSize, onOpen }: CellProps) {
  const { t } = useTranslation('post')
  const [failed, setFailed] = useState(false)
  return (
    <button
      type="button"
      aria-label={
        overlay
          ? `${t('post.openPhoto', { index: index + 1, total })}. ${t('post.morePhotos', { count: overlay })}`
          : t('post.openPhoto', { index: index + 1, total })
      }
      onClick={() => onOpen(index)}
      className={`relative block size-full overflow-hidden ${className}`}
    >
      {failed ? (
        <span
          aria-hidden
          className="flex size-full items-center justify-center bg-linear-to-br from-active-bg to-surface-soft text-ink-muted"
        >
          <ImageOff className="size-6" />
        </span>
      ) : (
        <img
          src={image.url}
          alt={image.alt ?? t('post.photoAlt', { index: index + 1, total })}
          loading="lazy"
          onLoad={(e) => onLoadSize?.(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      )}
      {overlay ? (
        <span className="absolute inset-0 flex items-center justify-center bg-scrim text-section-title text-on-scrim">
          {t('post.morePhotosBadge', { count: overlay })}
        </span>
      ) : null}
    </button>
  )
}

export function PostMosaic({ images }: PostMosaicProps) {
  const [openAt, setOpenAt] = useState<number | null>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const total = images.length
  if (total === 0) return null

  const open = (index: number) => setOpenAt(index)
  const extra = total > 3 ? total - 3 : 0

  // Single photo: landscape keeps its own ratio, portrait is shown 3:4 and centered
  const w = size?.w ?? images[0].width
  const h = size?.h ?? images[0].height
  const isPortrait = !!w && !!h && w < h
  const singleRatio = w && h && !isPortrait ? w / h : 3 / 4

  return (
    <>
      <div
        className={
          total === 1
            ? `mx-auto overflow-hidden ${isPortrait || !w ? 'w-full max-w-[390px]' : 'max-h-[520px]'}`
            : 'h-[380px] overflow-hidden'
        }
        style={total === 1 ? { aspectRatio: singleRatio } : undefined}
      >
        {total === 1 ? (
          <MosaicCell
            image={images[0]}
            index={0}
            total={total}
            onLoadSize={(width, height) => setSize({ w: width, h: height })}
            onOpen={open}
          />
        ) : (
          <div className="grid size-full grid-cols-[2fr_1fr] grid-rows-2 gap-1">
            <MosaicCell image={images[0]} index={0} total={total} className="row-span-2" onOpen={open} />
            <MosaicCell
              image={images[1]}
              index={1}
              total={total}
              className={total === 2 ? 'row-span-2' : ''}
              onOpen={open}
            />
            {total >= 3 && (
              <MosaicCell image={images[2]} index={2} total={total} overlay={extra} onOpen={open} />
            )}
          </div>
        )}
      </div>
      <PostLightbox
        images={images}
        open={openAt !== null}
        startIndex={openAt ?? 0}
        onClose={() => setOpenAt(null)}
      />
    </>
  )
}
