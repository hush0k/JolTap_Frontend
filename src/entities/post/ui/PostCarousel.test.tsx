import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithI18n } from '../lib/testing'
import type { PostImage } from '../model/types'
import { PostCarousel } from './PostCarousel'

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

  // Known bug, reproduced first: PostCarousel only realigns on mount and when
  // the count changes. After a viewport resize the scroller keeps the old
  // pixel offset, so the visible slide no longer matches the counter.
  // Expected to fail until a resize handler re-aligns to the current index.
  // When it is fixed, this test will start failing: switch it.fails to it.
  it.fails('re-aligns to the current slide when the viewport width changes', async () => {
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
})
