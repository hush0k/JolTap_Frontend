import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ReactElement } from 'react'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { postLocales } from '../locales'
import { PostCardSkeleton } from './PostCardSkeleton'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { post: postLocales.en })

describe('PostCardSkeleton', () => {
  it('is announced as a busy status region', () => {
    renderWithI18n(<PostCardSkeleton />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
  })

  it('mirrors the card layout: header, photo, text, chip, with the card bottom padding', () => {
    renderWithI18n(<PostCardSkeleton />)
    const root = screen.getByRole('status')
    expect(root).toHaveClass('pb-2')
    // First child is the screen-reader loading label
    const parts = (Array.from(root.children) as HTMLElement[]).slice(1)
    const at = (cls: string) => parts.findIndex((el) => el.classList.contains(cls))
    expect(parts[0].querySelector('.size-10')).not.toBeNull()
    expect(at('h-60')).toBe(1)
    expect(at('w-2/3')).toBeGreaterThan(at('h-60'))
    expect(at('w-40')).toBeGreaterThan(at('w-2/3'))
  })
})
