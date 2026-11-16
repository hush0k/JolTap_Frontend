import { useState } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { ReactElement } from 'react'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { postLocales } from '../locales'
import type { PostImage } from '../model/types'
import { PostLightbox } from './PostLightbox'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { post: postLocales.en })

const images: PostImage[] = [1, 2, 3].map((n) => ({
  id: `i${n}`,
  url: `/mocks/post-${n}.svg`,
  alt: null,
}))

function Harness({ startIndex = 0 }: { startIndex?: number }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>Trigger</button>
      <PostLightbox images={images} open={open} startIndex={startIndex} onClose={() => setOpen(false)} />
    </>
  )
}

describe('PostLightbox', () => {
  it('renders nothing while closed', () => {
    renderWithI18n(<PostLightbox images={images} open={false} onClose={() => {}} />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('opens as a labelled modal dialog with a counter and slides', async () => {
    renderWithI18n(<Harness />)
    await userEvent.click(screen.getByText('Trigger'))

    const dialog = screen.getByRole('dialog', { name: 'Photo viewer' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByText('1 / 3')).toHaveAttribute('aria-live', 'polite')
    expect(dialog.querySelectorAll('[aria-roledescription="slide"]')).toHaveLength(3)
  })

  it('starts at the requested index', async () => {
    renderWithI18n(<Harness startIndex={2} />)
    await userEvent.click(screen.getByText('Trigger'))
    expect(screen.getByText('3 / 3')).toBeInTheDocument()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    renderWithI18n(<Harness />)
    const trigger = screen.getByText('Trigger')
    await userEvent.click(trigger)
    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('closes with the close button', async () => {
    renderWithI18n(<Harness />)
    await userEvent.click(screen.getByText('Trigger'))
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('navigates with the arrow buttons and disables them at the edges', async () => {
    renderWithI18n(<Harness />)
    await userEvent.click(screen.getByText('Trigger'))

    const prev = screen.getByRole('button', { name: 'Previous photo' })
    const next = screen.getByRole('button', { name: 'Next photo' })
    expect(prev).toBeDisabled()

    await userEvent.click(next)
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
    expect(prev).toBeEnabled()

    await userEvent.click(next)
    expect(screen.getByText('3 / 3')).toBeInTheDocument()
    expect(next).toBeDisabled()
  })

  it('clamps an out-of-range start index into the slides', async () => {
    renderWithI18n(<Harness startIndex={9} />)
    await userEvent.click(screen.getByText('Trigger'))
    expect(screen.getByText('3 / 3')).toBeInTheDocument()
  })

  it('moves focus to the close button on open', async () => {
    renderWithI18n(<Harness />)
    await userEvent.click(screen.getByText('Trigger'))
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
  })

  it('goes back with the previous button and keeps the counter in sync', async () => {
    renderWithI18n(<Harness />)
    await userEvent.click(screen.getByText('Trigger'))
    await userEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    await userEvent.click(screen.getByRole('button', { name: 'Previous photo' }))
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous photo' })).toBeDisabled()
  })

  it('does not move past the last slide with ArrowRight', async () => {
    renderWithI18n(<Harness startIndex={2} />)
    await userEvent.click(screen.getByText('Trigger'))
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByText('3 / 3')).toBeInTheDocument()
  })

  it('navigates with the keyboard arrows', async () => {
    renderWithI18n(<Harness />)
    await userEvent.click(screen.getByText('Trigger'))

    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
  })
})
