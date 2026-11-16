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
    expect(screen.getByText('nomad_dan')).toBeInTheDocument()
    expect(screen.getByText('Newcomer')).toBeInTheDocument()
    expect(screen.getByText('Sunrise above the clouds.')).toBeInTheDocument()
    expect(screen.getByText('Altyn-Emel')).toBeInTheDocument()
  })

  it('prefers the display name over the username', () => {
    renderWithI18n(<PostCard post={byId('p-three')} />)
    expect(screen.getByText('Aigerim Sadykova')).toBeInTheDocument()
  })

  it('shows the location chip when the post has a location', () => {
    renderWithI18n(<PostCard post={byId('p-two')} />)
    expect(screen.getByText('Charyn Canyon')).toBeInTheDocument()
  })

  it('omits the location chip and text when absent', () => {
    const post = { ...byId('p-two'), location: null, text: null }
    const { container } = renderWithI18n(<PostCard post={post} />)
    expect(screen.getByText('Aigerim Sadykova')).toBeInTheDocument()
    expect(screen.queryByText('Charyn Canyon')).toBeNull()
    expect(container.querySelector('p')).toBeNull()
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

  it('reflects liked and saved state with aria-pressed and calls handlers', async () => {
    const onLike = vi.fn()
    const onSave = vi.fn()
    renderWithI18n(<PostCard post={byId('p-three')} onLike={onLike} onSave={onSave} />)
    const like = screen.getByRole('button', { name: /^Remove like/ })
    const save = screen.getByRole('button', { name: 'Remove from saved' })
    expect(like).toHaveAttribute('aria-pressed', 'true')
    expect(save).toHaveAttribute('aria-pressed', 'true')
    expect(like).toHaveTextContent('1024')

    await userEvent.click(like)
    await userEvent.click(save)
    expect(onLike).toHaveBeenCalledOnce()
    expect(onSave).toHaveBeenCalledOnce()
  })

  it('lets controlled props override the post data', () => {
    renderWithI18n(
      <PostCard post={byId('p-three')} liked={false} likesCount={5} saved={false} onLike={() => {}} onSave={() => {}} />,
    )
    const like = screen.getByRole('button', { name: 'Like, 5 likes' })
    expect(like).toHaveAttribute('aria-pressed', 'false')
    expect(like).toHaveTextContent('5')
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('hides like, save and share without handlers', () => {
    renderWithI18n(<PostCard post={byId('p-one')} />)
    expect(screen.queryByRole('button', { name: /like/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /save|saved/i })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull()
  })

  it('renders only the actions that have handlers', () => {
    renderWithI18n(<PostCard post={byId('p-one')} onLike={() => {}} />)
    expect(screen.getByRole('button', { name: /^Remove like/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Save/ })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull()
  })

  it('shows the comment count as plain text without a comments handler', () => {
    renderWithI18n(<PostCard post={byId('p-one')} />)
    expect(screen.queryByRole('button', { name: 'Open comments' })).toBeNull()
    expect(screen.getByRole('img', { name: '14 comments' })).toBeInTheDocument()
  })

  it('does not flip aria-pressed by itself when the parent keeps liked controlled', async () => {
    const onLike = vi.fn()
    renderWithI18n(<PostCard post={byId('p-one')} liked={false} onLike={onLike} />)
    const like = screen.getByRole('button', { name: /^Like/ })
    await userEvent.click(like)
    expect(onLike).toHaveBeenCalledOnce()
    expect(like).toHaveAttribute('aria-pressed', 'false')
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

  it('lays out header, photo, text, location chip and actions in that order', () => {
    renderWithI18n(<PostCard post={byId('p-one')} onLike={() => {}} />)
    const blocks = [
      screen.getByText('nomad_dan'),
      screen.getByRole('button', { name: 'Open photo 1 of 1' }),
      screen.getByText('Sunrise above the clouds.'),
      screen.getByText('Altyn-Emel'),
      screen.getByRole('button', { name: /^Remove like/ }),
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
