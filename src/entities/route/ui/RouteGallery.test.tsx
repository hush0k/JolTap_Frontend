import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { routeLocales } from '../locales'
import type { RoutePhoto } from '../model/types'
import { RouteGallery } from './RouteGallery'

const renderWithI18n = (ui: Parameters<typeof renderI18n>[0]) => renderI18n(ui, { route: routeLocales.en })

const photos = (count: number, alt: string | null = null): RoutePhoto[] =>
  Array.from({ length: count }, (_, i) => ({ id: `p${i}`, url: `/mocks/photo-${i}.svg`, alt }))

describe('RouteGallery', () => {
  it('renders nothing when there are no photos', () => {
    const { container } = renderWithI18n(<RouteGallery photos={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows a single photo without +N', () => {
    renderWithI18n(<RouteGallery photos={photos(1)} />)
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Open photo 1 of 1' })).toBeInTheDocument()
    expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument()
  })

  it('shows two photos without +N', () => {
    renderWithI18n(<RouteGallery photos={photos(2)} />)
    expect(screen.getAllByRole('button')).toHaveLength(2)
    expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument()
  })

  it('shows exactly three photos without +N', () => {
    renderWithI18n(<RouteGallery photos={photos(3)} />)
    expect(screen.getAllByRole('button')).toHaveLength(3)
    expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument()
  })

  it('shows +1 on the third photo when there are four', () => {
    renderWithI18n(<RouteGallery photos={photos(4)} />)
    expect(screen.getAllByRole('button')).toHaveLength(3)
    const third = screen.getByRole('button', { name: 'Open photo 3 of 4' })
    expect(third).toHaveTextContent('+1')
  })

  it('shows +7 on the third photo when there are ten', () => {
    renderWithI18n(<RouteGallery photos={photos(10)} />)
    expect(screen.getAllByRole('button')).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Open photo 3 of 10' })).toHaveTextContent('+7')
    expect(screen.getByText('+7')).toBeInTheDocument()
  })

  it('uses the photo alt text when it is provided and a numbered fallback otherwise', () => {
    const list: RoutePhoto[] = [
      { id: 'a', url: '/a.svg', alt: 'Canyon wall' },
      { id: 'b', url: '/b.svg', alt: null },
    ]
    renderWithI18n(<RouteGallery photos={list} />)
    expect(screen.getByRole('img', { name: 'Canyon wall' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Photo 2 of 2' })).toBeInTheDocument()
  })

  it('calls onOpen with the index of the clicked visible photo', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    renderWithI18n(<RouteGallery photos={photos(10)} onOpen={onOpen} />)
    await user.click(screen.getByRole('button', { name: 'Open photo 1 of 10' }))
    await user.click(screen.getByRole('button', { name: 'Open photo 3 of 10' }))
    expect(onOpen.mock.calls).toEqual([[0], [2]])
  })

  it('opens a photo from the keyboard', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    renderWithI18n(<RouteGallery photos={photos(2)} onOpen={onOpen} />)
    await user.tab()
    expect(screen.getByRole('button', { name: 'Open photo 1 of 2' })).toHaveFocus()
    await user.keyboard('{Enter}')
    await user.tab()
    await user.keyboard(' ')
    expect(onOpen.mock.calls).toEqual([[0], [1]])
  })
})
