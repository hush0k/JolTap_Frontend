import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { ReactElement } from 'react'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { postLocales } from '../locales'
import { postFixtures } from '../api/mocks'
import { PostCard } from './PostCard'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { post: postLocales.en })

const byId = (id: string) => postFixtures.find((p) => p.id === id)!

describe('PostCard', () => {
  it('shows author, rank, text and location', () => {
    renderWithI18n(<PostCard post={byId('p-one')} />)
    expect(screen.getAllByText('nomad_dan').length).toBeGreaterThan(0)
    expect(screen.getByText(/Explorer/)).toBeInTheDocument()
    expect(screen.getByText('Sunrise above the clouds.')).toBeInTheDocument()
    expect(screen.getByText('Altyn-Emel')).toBeInTheDocument()
  })

  it('prefers the display name over the username', () => {
    renderWithI18n(<PostCard post={byId('p-three')} />)
    expect(screen.getAllByText('Aigerim Sadykova').length).toBeGreaterThan(0)
  })

  it('shows the location chip when the post has a location', () => {
    renderWithI18n(<PostCard post={byId('p-two')} />)
    expect(screen.getByText('Charyn Canyon')).toBeInTheDocument()
  })

  it('omits the location chip and text when absent', () => {
    const post = { ...byId('p-two'), location: null, text: null }
    renderWithI18n(<PostCard post={post} />)
    expect(screen.getAllByText('Aigerim Sadykova').length).toBeGreaterThan(0)
    expect(screen.queryByText('Charyn Canyon')).toBeNull()
    expect(screen.queryByText('Sunrise above the clouds.')).toBeNull()
    expect(screen.queryByRole('button', { name: 'more' })).toBeNull()
  })

  it('collapses the text back and keeps the toggle linked to it', async () => {
    const post = byId('p-three')
    renderWithI18n(<PostCard post={post} />)
    const toggle = screen.getByRole('button', { name: 'more' })
    await userEvent.click(toggle)
    const text = screen.getByText(post.text!)
    expect(toggle).toHaveAttribute('aria-controls', text.id)

    await userEvent.click(screen.getByRole('button', { name: 'less' }))
    expect(screen.queryByText(post.text!)).toBeNull()
    expect(screen.getByRole('button', { name: 'more' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('truncates long text and expands it on demand', async () => {
    const post = byId('p-three')
    renderWithI18n(<PostCard post={post} />)
    const toggle = screen.getByRole('button', { name: 'more' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(post.text!)).toBeNull()

    await userEvent.click(toggle)
    expect(screen.getByText(post.text!)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'less' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('does not show the toggle for short text', () => {
    renderWithI18n(<PostCard post={byId('p-one')} />)
    expect(screen.queryByRole('button', { name: 'more' })).toBeNull()
  })

  it('starts expanded with defaultExpanded', () => {
    const post = byId('p-three')
    renderWithI18n(<PostCard post={post} defaultExpanded />)
    expect(screen.getByText(post.text!)).toBeInTheDocument()
  })

  it('has no More button without a handler', () => {
    renderWithI18n(<PostCard post={byId('p-one')} />)
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull()
  })

  it('shows the More button with a handler, calls it and renders moreSlot', async () => {
    const onMoreClick = vi.fn()
    renderWithI18n(<PostCard post={byId('p-one')} onMoreClick={onMoreClick} moreSlot={<i>slot</i>} />)
    await userEvent.click(screen.getByRole('button', { name: 'More' }))
    expect(onMoreClick).toHaveBeenCalledOnce()
    expect(screen.getByText('slot')).toBeInTheDocument()
  })

  it('renders like and save slots and no built-in like or save buttons without them', () => {
    const { unmount } = renderWithI18n(<PostCard post={byId('p-one')} />)
    expect(screen.queryByRole('button', { name: /like/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /save/i })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull()
    unmount()
    renderWithI18n(
      <PostCard
        post={byId('p-one')}
        likeSlot={<button type="button">Like slot</button>}
        saveSlot={<button type="button">Save slot</button>}
      />,
    )
    expect(screen.getByRole('button', { name: 'Like slot' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save slot' })).toBeInTheDocument()
  })

  it('shows the comment count as plain text without a comments handler', () => {
    renderWithI18n(<PostCard post={byId('p-one')} />)
    expect(screen.queryByRole('button', { name: 'Open comments' })).toBeNull()
    expect(screen.getByRole('img', { name: '14 comments' })).toBeInTheDocument()
  })

  it('calls share and comments handlers', async () => {
    const onShare = vi.fn()
    const onCommentsClick = vi.fn()
    renderWithI18n(<PostCard post={byId('p-one')} onShare={onShare} onCommentsClick={onCommentsClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Share' }))
    await userEvent.click(screen.getByRole('button', { name: 'Open comments' }))
    expect(onShare).toHaveBeenCalledOnce()
    expect(onCommentsClick).toHaveBeenCalledOnce()
  })

  it('renders extra actions and handles author click', async () => {
    const onAuthorClick = vi.fn()
    renderWithI18n(
      <PostCard post={byId('p-one')} actions={<button>Extra</button>} onAuthorClick={onAuthorClick} />,
    )
    expect(screen.getByRole('button', { name: 'Extra' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'nomad_dan profile' }))
    expect(onAuthorClick).toHaveBeenCalledOnce()
  })

  it('lays out header, photo, actions, text and location in that order', () => {
    renderWithI18n(<PostCard post={byId('p-one')} likeSlot={<button type="button">Like slot</button>} />)
    const blocks = [
      screen.getAllByText('nomad_dan')[0],
      screen.getByRole('button', { name: 'Open photo 1 of 1' }),
      screen.getByRole('button', { name: 'Like slot' }),
      screen.getByText('Sunrise above the clouds.'),
      screen.getByText('Altyn-Emel'),
    ]
    for (let i = 0; i < blocks.length - 1; i++) {
      expect(blocks[i].compareDocumentPosition(blocks[i + 1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  it('opens the lightbox from a photo', async () => {
    renderWithI18n(<PostCard post={byId('p-seven')} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open photo 1 of 7' }))
    expect(screen.getByRole('dialog', { name: 'Photo viewer' })).toBeInTheDocument()
  })
})
