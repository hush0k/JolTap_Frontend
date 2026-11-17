import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { renderWithI18n } from '@/shared/lib/testing'
import { routeLocales } from '../locales'
import type { RoutePhoto } from '../model/types'
import { RouteLightbox } from './RouteLightbox'

const photos3: RoutePhoto[] = [
  { id: 'a', url: '/a.svg', alt: null },
  { id: 'b', url: '/b.svg', alt: 'Canyon wall' },
  { id: 'c', url: '/c.svg', alt: null },
]

const render = (ui: React.ReactElement) => renderWithI18n(ui, { route: routeLocales.en })

// Owns the index like RouteCard does
function Controlled({ photos, start, onClose }: { photos: RoutePhoto[]; start: number; onClose: () => void }) {
  const [index, setIndex] = useState(start)
  return <RouteLightbox photos={photos} index={index} onIndexChange={setIndex} onClose={onClose} />
}

// Opener button that restores focus target, mirrors the gallery
function WithOpener({ photos }: { photos: RoutePhoto[] }) {
  const [index, setIndex] = useState<number | null>(null)
  return (
    <>
      <button type="button" onClick={() => setIndex(0)}>
        Opener
      </button>
      {index !== null && (
        <RouteLightbox photos={photos} index={index} onIndexChange={setIndex} onClose={() => setIndex(null)} />
      )}
    </>
  )
}

describe('RouteLightbox', () => {
  it('shows a modal dialog with the caption, image and controls', () => {
    render(<Controlled photos={photos3} start={0} onClose={() => {}} />)
    const dialog = screen.getByRole('dialog', { name: 'Photo viewer' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(within(dialog).getByText('Photo 1 of 3')).toBeInTheDocument()
    expect(within(dialog).getByRole('img', { name: 'Photo 1 of 3' })).toHaveAttribute('src', '/a.svg')
    expect(within(dialog).getByRole('button', { name: 'Close' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Next photo' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Previous photo' })).toBeInTheDocument()
  })

  it('uses the author alt text when the photo has one', () => {
    render(<Controlled photos={photos3} start={1} onClose={() => {}} />)
    expect(screen.getByRole('img', { name: 'Canyon wall' })).toHaveAttribute('src', '/b.svg')
  })

  it('moves to the next and previous photo with the buttons', async () => {
    const user = userEvent.setup()
    render(<Controlled photos={photos3} start={0} onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Next photo' }))
    expect(screen.getByText('Photo 2 of 3')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Previous photo' }))
    expect(screen.getByText('Photo 1 of 3')).toBeInTheDocument()
  })

  it('wraps from the last photo to the first and back', async () => {
    const user = userEvent.setup()
    render(<Controlled photos={photos3} start={2} onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Next photo' }))
    expect(screen.getByText('Photo 1 of 3')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Previous photo' }))
    expect(screen.getByText('Photo 3 of 3')).toBeInTheDocument()
  })

  it('navigates with the arrow keys', async () => {
    const user = userEvent.setup()
    render(<Controlled photos={photos3} start={0} onClose={() => {}} />)
    await user.keyboard('{ArrowRight}')
    expect(screen.getByText('Photo 2 of 3')).toBeInTheDocument()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByText('Photo 3 of 3')).toBeInTheDocument()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByText('Photo 2 of 3')).toBeInTheDocument()
  })

  it('hides prev and next for a single photo and ignores arrow keys', async () => {
    const user = userEvent.setup()
    render(<Controlled photos={[photos3[0]]} start={0} onClose={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Next photo' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Previous photo' })).not.toBeInTheDocument()
    await user.keyboard('{ArrowRight}{ArrowLeft}')
    expect(screen.getByText('Photo 1 of 1')).toBeInTheDocument()
  })

  it('closes with Escape and with the close button', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { unmount } = render(<Controlled photos={photos3} start={0} onClose={onClose} />)
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
    unmount()

    const onClose2 = vi.fn()
    render(<Controlled photos={photos3} start={0} onClose={onClose2} />)
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose2).toHaveBeenCalledTimes(1)
  })

  it('moves focus into the dialog on open and returns it to the opener on close', async () => {
    const user = userEvent.setup()
    render(<WithOpener photos={photos3} />)
    const opener = screen.getByRole('button', { name: 'Opener' })
    await user.click(opener)
    expect(screen.getByRole('dialog')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it('keeps Tab focus inside the dialog', async () => {
    const user = userEvent.setup()
    render(<WithOpener photos={photos3} />)
    await user.click(screen.getByRole('button', { name: 'Opener' }))
    const dialog = screen.getByRole('dialog')
    for (let i = 0; i < 6; i++) {
      await user.tab()
      expect(dialog.contains(document.activeElement)).toBe(true)
    }
  })

  it('does not render when there is no photo at the index', () => {
    const { container } = render(<RouteLightbox photos={photos3} index={9} onIndexChange={() => {}} onClose={() => {}} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(container).toBeEmptyDOMElement()
  })
})
