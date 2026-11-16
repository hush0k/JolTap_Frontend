import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { ReactElement } from 'react'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { postLocales } from '../locales'
import type { PostImage } from '../model/types'
import { PostMosaic } from './PostMosaic'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { post: postLocales.en })

const make = (n: number): PostImage[] =>
  Array.from({ length: n }, (_, i) => ({ id: `i${i}`, url: `/mocks/post-${i + 1}.svg`, alt: null }))

describe('PostMosaic', () => {
  it('renders nothing without photos', () => {
    const { container } = renderWithI18n(<PostMosaic images={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it.each([1, 2, 3, 7])('renders one button per visible photo for %i photos', (n) => {
    renderWithI18n(<PostMosaic images={make(n)} />)
    expect(screen.getAllByRole('button', { name: /Open photo/ })).toHaveLength(Math.min(n, 3))
  })

  it('shows +N for photos beyond the third', () => {
    renderWithI18n(<PostMosaic images={make(7)} />)
    expect(screen.getByText('+4')).toBeInTheDocument()
  })

  it('shows no counter for exactly three photos', () => {
    renderWithI18n(<PostMosaic images={make(3)} />)
    expect(screen.queryByText(/^\+/)).toBeNull()
  })

  it('opens the lightbox at the clicked photo', async () => {
    renderWithI18n(<PostMosaic images={make(7)} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open photo 2 of 7' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('2 / 7')).toBeInTheDocument()
  })

  it('opens at the third photo from the +N cell', async () => {
    renderWithI18n(<PostMosaic images={make(7)} />)
    await userEvent.click(screen.getByRole('button', { name: /^Open photo 3 of 7/ }))
    expect(screen.getByText('3 / 7')).toBeInTheDocument()
  })

  it.each([4, 5, 7])('shows +%i on the third cell for %i photos', (n) => {
    renderWithI18n(<PostMosaic images={make(n)} />)
    expect(screen.getByText(`+${n - 3}`)).toBeInTheDocument()
  })

  it.each([1, 2, 3])('shows no counter for %i photos', (n) => {
    renderWithI18n(<PostMosaic images={make(n)} />)
    expect(screen.queryByText(/^\+\d+$/)).toBeNull()
  })

  it('returns focus to the photo that opened the lightbox', async () => {
    renderWithI18n(<PostMosaic images={make(7)} />)
    const cell = screen.getByRole('button', { name: 'Open photo 2 of 7' })
    await userEvent.click(cell)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(cell).toHaveFocus()
  })

  it('opens at the newly clicked photo after a previous close', async () => {
    renderWithI18n(<PostMosaic images={make(7)} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open photo 2 of 7' }))
    await userEvent.keyboard('{Escape}')
    await userEvent.click(screen.getByRole('button', { name: 'Open photo 1 of 7' }))
    expect(screen.getByText('1 / 7')).toBeInTheDocument()
  })

  it('falls back to a placeholder when an image fails to load', () => {
    renderWithI18n(<PostMosaic images={make(1)} />)
    fireEvent.error(document.querySelector('img') as HTMLImageElement)
    const button = screen.getByRole('button', { name: 'Open photo 1 of 1' })
    expect(button.querySelector('img')).toBeNull()
  })

  it('uses the image alt text when given, otherwise a numbered fallback', () => {
    const images = [
      { id: 'a', url: '/mocks/post-1.svg', alt: 'Lake at dawn' },
      { id: 'b', url: '/mocks/post-2.svg', alt: null },
    ]
    renderWithI18n(<PostMosaic images={images} />)
    expect(screen.getByAltText('Lake at dawn')).toBeInTheDocument()
    expect(screen.getByAltText('Photo 2 of 2')).toBeInTheDocument()
  })

  it('shows a translated +N and names the extra photos for assistive tech', () => {
    renderWithI18n(<PostMosaic images={make(7)} />)
    expect(screen.getByText('+4')).toBeVisible()
    expect(screen.getByRole('button', { name: /4 more photos/ })).toBeInTheDocument()
  })
})
