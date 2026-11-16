import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactElement } from 'react'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { postLocales } from '../locales'
import type { PostImage } from '../model/types'
import { PostCarousel } from './PostCarousel'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { post: postLocales.en })

const images: PostImage[] = Array.from({ length: 7 }, (_, i) => ({
  id: `i${i}`,
  url: `/mocks/post-${i + 1}.svg`,
  alt: null,
}))

// jsdom has no layout, so the slide width and scrollTo are stubbed.
let slideWidth = 400
const scrollTo = vi.fn()

beforeEach(() => {
  slideWidth = 400
  scrollTo.mockClear()
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => slideWidth,
  })
  Object.defineProperty(Element.prototype, 'scrollTo', { configurable: true, value: scrollTo })
})

afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, 'clientWidth')
  Reflect.deleteProperty(Element.prototype, 'scrollTo')
})

describe('PostCarousel', () => {
  it('shows the counter for the starting slide', () => {
    renderWithI18n(<PostCarousel images={images} startIndex={2} />)
    expect(screen.getByText('3 / 7')).toBeInTheDocument()
  })

  it('aligns the scroller to the starting slide on mount', () => {
    renderWithI18n(<PostCarousel images={images} startIndex={3} />)
    expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ left: 1200 }))
  })

  it('moves to the next slide with ArrowRight and scrolls to it', async () => {
    renderWithI18n(<PostCarousel images={images} />)
    scrollTo.mockClear()

    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByText('2 / 7')).toBeInTheDocument()
    expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ left: 400 }))
  })

  // Regression: after a viewport resize the scroller used to keep the old
  // pixel offset, so the visible slide no longer matched the counter.
  it('re-aligns to the current slide when the viewport width changes', async () => {
    renderWithI18n(<PostCarousel images={images} />)
    for (let i = 0; i < 4; i++) await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByText('5 / 7')).toBeInTheDocument()
    scrollTo.mockClear()

    slideWidth = 300
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })

    expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ left: 1200 }))
  })

  it('uses its own label, distinct from the lightbox dialog label', () => {
    renderWithI18n(<PostCarousel images={images} />)
    expect(screen.getByRole('group', { name: 'Photo carousel' })).toBeInTheDocument()
    expect(screen.queryByText('Photo viewer')).toBeNull()
  })

  it('hides inactive slides from assistive tech and focus, and follows the current slide', async () => {
    renderWithI18n(<PostCarousel images={images} />)
    // Hidden slides are excluded from the accessible name lookup, so query by roledescription
    const slides = () => screen.getByRole('group', { name: 'Photo carousel' }).querySelectorAll('[aria-roledescription="slide"]')
    expect(slides()[0]).not.toHaveAttribute('aria-hidden')
    expect(slides()[0]).not.toHaveAttribute('inert')
    expect(slides()[1]).toHaveAttribute('aria-hidden', 'true')
    expect(slides()[1]).toHaveAttribute('inert')
    await userEvent.keyboard('{ArrowRight}')
    expect(slides()[0]).toHaveAttribute('aria-hidden', 'true')
    expect(slides()[0]).toHaveAttribute('inert')
    expect(slides()[1]).not.toHaveAttribute('inert')
  })

  it('styles the arrows for a dark background without important overrides', () => {
    renderWithI18n(<PostCarousel images={images} startIndex={1} />)
    for (const name of ['Previous photo', 'Next photo']) {
      const btn = screen.getByRole('button', { name, hidden: true })
      expect(btn).toHaveClass('text-on-scrim')
      expect(btn.className).not.toContain('!')
    }
  })
})
