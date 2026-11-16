import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { IconButton } from '@/shared/ui/IconButton'
import type { PostImage } from '../model/types'
import {
  canGoNext,
  canGoPrev,
  clampIndex,
  indexFromScroll,
  scrollLeftForIndex,
} from '../lib/carousel'

type PostCarouselProps = {
  images: PostImage[]
  startIndex?: number
}

const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function PostCarousel({ images, startIndex = 0 }: PostCarouselProps) {
  const { t } = useTranslation('post')
  const count = images.length
  const [index, setIndex] = useState(() => clampIndex(startIndex, count))
  const scrollerRef = useRef<HTMLDivElement>(null)
  const indexRef = useRef(index)

  const scrollToIndex = useCallback(
    (i: number, smooth: boolean) => {
      const el = scrollerRef.current
      if (!el || typeof el.scrollTo !== 'function') return
      el.scrollTo({
        left: scrollLeftForIndex(i, el.clientWidth, count),
        behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto',
      })
    },
    [count],
  )

  // Start position without animation, before the first paint
  useLayoutEffect(() => {
    scrollToIndex(indexRef.current, false)
  }, [scrollToIndex])

  // Keep the current slide aligned when the viewport width changes
  useEffect(() => {
    const onResize = () => scrollToIndex(indexRef.current, false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [scrollToIndex])

  const go = useCallback(
    (next: number) => {
      const clamped = clampIndex(next, count)
      indexRef.current = clamped
      setIndex(clamped)
      scrollToIndex(clamped, true)
    },
    [count, scrollToIndex],
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') go(indexRef.current - 1)
      else if (e.key === 'ArrowRight') go(indexRef.current + 1)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [go])

  const handleScroll = () => {
    const el = scrollerRef.current
    if (!el) return
    const next = indexFromScroll(el.scrollLeft, el.clientWidth, count)
    indexRef.current = next
    setIndex(next)
  }

  return (
    <div className="relative size-full">
      <div
        ref={scrollerRef}
        role="group"
        aria-roledescription="carousel"
        aria-label={t('post.carouselLabel')}
        onScroll={handleScroll}
        className="flex size-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, i) => (
          <div
            key={image.id}
            role="group"
            aria-roledescription="slide"
            aria-label={t('post.photoAlt', { index: i + 1, total: count })}
            aria-hidden={i !== index || undefined}
            inert={i !== index}
            className="flex size-full shrink-0 snap-center items-center justify-center"
          >
            <img
              src={image.url}
              alt={image.alt ?? t('post.photoAlt', { index: i + 1, total: count })}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ))}
      </div>

      <div className="absolute left-4 top-1/2 hidden -translate-y-1/2 md:block">
        <IconButton
          icon={ChevronLeft}
          aria-label={t('post.prevPhoto')}
          disabled={!canGoPrev(index)}
          onClick={() => go(index - 1)}
          tone="onScrim"
        />
      </div>
      <div className="absolute right-4 top-1/2 hidden -translate-y-1/2 md:block">
        <IconButton
          icon={ChevronRight}
          aria-label={t('post.nextPhoto')}
          disabled={!canGoNext(index, count)}
          onClick={() => go(index + 1)}
          tone="onScrim"
        />
      </div>

      <p
        aria-live="polite"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-num text-on-scrim"
      >
        {t('post.counter', { current: index + 1, total: count })}
      </p>
    </div>
  )
}
