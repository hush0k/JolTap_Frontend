import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithI18n } from '../lib/testing'
import { postFixtures } from '../api/mocks'
import { PostCard } from './PostCard'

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

  it('omits the location chip and text when absent', () => {
    renderWithI18n(<PostCard post={byId('p-two')} />)
    expect(screen.getByText('Charyn Canyon')).toBeInTheDocument()
    renderWithI18n(<PostCard post={{ ...byId('p-two'), location: null, text: null }} />)
    expect(screen.getAllByText('Charyn Canyon')).toHaveLength(1)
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

  it('shows the More button only with a handler and calls it', async () => {
    const onMoreClick = vi.fn()
    const { unmount } = renderWithI18n(<PostCard post={byId('p-one')} />)
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull()
    unmount()

    renderWithI18n(<PostCard post={byId('p-one')} onMoreClick={onMoreClick} moreSlot={<i>slot</i>} />)
    await userEvent.click(screen.getByRole('button', { name: 'More' }))
    expect(onMoreClick).toHaveBeenCalledOnce()
    expect(screen.getByText('slot')).toBeInTheDocument()
  })

  it('reflects liked and saved state with aria-pressed and calls handlers', async () => {
    const onLike = vi.fn()
    const onSave = vi.fn()
    renderWithI18n(<PostCard post={byId('p-three')} onLike={onLike} onSave={onSave} />)
    const like = screen.getByRole('button', { name: 'Like' })
    const save = screen.getByRole('button', { name: 'Save' })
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
    const like = screen.getByRole('button', { name: 'Like' })
    expect(like).toHaveAttribute('aria-pressed', 'false')
    expect(like).toHaveTextContent('5')
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('hides like, save and share without handlers', () => {
    renderWithI18n(<PostCard post={byId('p-one')} />)
    expect(screen.queryByRole('button', { name: 'Like' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull()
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

  it('opens the lightbox from a photo', async () => {
    renderWithI18n(<PostCard post={byId('p-seven')} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open photo 1 of 7' }))
    expect(screen.getByRole('dialog', { name: 'Photo viewer' })).toBeInTheDocument()
  })
})
