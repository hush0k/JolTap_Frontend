import { useState } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { postLocales } from '../locales'
import { PostActions } from './PostActions'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { post: postLocales.en })

function Harness() {
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  return (
    <PostActions
      liked={liked}
      likesCount={liked ? 6 : 5}
      commentsCount={0}
      saved={saved}
      onLike={() => setLiked((v) => !v)}
      onSave={() => setSaved((v) => !v)}
    />
  )
}

describe('PostActions', () => {
  it('names the like button by its state and includes the count', async () => {
    renderWithI18n(<Harness />)
    const like = screen.getByRole('button', { name: 'Like, 5 likes' })
    await userEvent.click(like)
    expect(screen.getByRole('button', { name: 'Remove like, 6 likes' })).toBe(like)
    await userEvent.click(like)
    expect(like).toHaveAccessibleName('Like, 5 likes')
  })

  it('names the save button by its state', async () => {
    renderWithI18n(<Harness />)
    const save = screen.getByRole('button', { name: 'Save' })
    await userEvent.click(save)
    expect(save).toHaveAccessibleName('Remove from saved')
    expect(save).toHaveAttribute('aria-pressed', 'true')
  })

  it('announces count changes politely', () => {
    renderWithI18n(<Harness />)
    expect(screen.getByText('5')).toHaveAttribute('aria-live', 'polite')
  })

  it('shows the live like count and updates it after a like', async () => {
    const user = userEvent.setup()
    renderWithI18n(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Like, 5 likes' }))
    expect(screen.getByRole('button', { name: 'Remove like, 6 likes' })).toHaveTextContent('6')
  })

  it('reports the like state through aria-pressed', () => {
    const { unmount } = renderWithI18n(
      <PostActions liked={false} likesCount={1} commentsCount={0} saved={false} onLike={() => {}} />,
    )
    expect(screen.getByRole('button', { name: 'Like, 1 like' })).toHaveAttribute('aria-pressed', 'false')
    unmount()
    renderWithI18n(
      <PostActions liked likesCount={3} commentsCount={0} saved={false} onLike={() => {}} />,
    )
    expect(screen.getByRole('button', { name: 'Remove like, 3 likes' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('calls onLike once per click and does not call it when no handler is given', async () => {
    const user = userEvent.setup()
    const onLike = vi.fn()
    const { unmount } = renderWithI18n(
      <PostActions liked={false} likesCount={2} commentsCount={0} saved={false} onLike={onLike} />,
    )
    await user.click(screen.getByRole('button', { name: 'Like, 2 likes' }))
    expect(onLike).toHaveBeenCalledTimes(1)
    unmount()
    renderWithI18n(<PostActions liked={false} likesCount={2} commentsCount={0} saved={false} />)
    expect(screen.queryByRole('button', { name: /Like/ })).toBeNull()
  })

  it('uses the singular like label for one like', () => {
    renderWithI18n(
      <PostActions liked={false} likesCount={1} commentsCount={0} saved={false} onLike={() => {}} />,
    )
    expect(screen.getByRole('button', { name: 'Like, 1 like' })).toBeInTheDocument()
  })

  it('shows the comment count as a labelled image when there is no comments handler', () => {
    renderWithI18n(<PostActions liked={false} likesCount={0} commentsCount={1} saved={false} />)
    expect(screen.getByRole('img', { name: '1 comment' })).toHaveTextContent('1')
    expect(screen.queryByRole('button', { name: 'Open comments' })).toBeNull()
  })

  it('opens comments through a button when onCommentsClick is given', async () => {
    const user = userEvent.setup()
    const onCommentsClick = vi.fn()
    renderWithI18n(
      <PostActions liked={false} likesCount={0} commentsCount={4} saved={false} onCommentsClick={onCommentsClick} />,
    )
    await user.click(screen.getByRole('button', { name: 'Open comments' }))
    expect(onCommentsClick).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Open comments' })).toHaveTextContent('4')
  })

  it('uses the plural comment label for several comments and the zero form for none', () => {
    const { unmount } = renderWithI18n(
      <PostActions liked={false} likesCount={0} commentsCount={0} saved={false} />,
    )
    expect(screen.getByRole('img', { name: '0 comments' })).toBeInTheDocument()
    unmount()
    renderWithI18n(<PostActions liked={false} likesCount={0} commentsCount={3} saved={false} />)
    expect(screen.getByRole('img', { name: '3 comments' })).toBeInTheDocument()
  })

  it('reports saved state through aria-pressed and the label', () => {
    renderWithI18n(<PostActions liked={false} likesCount={0} commentsCount={0} saved onSave={() => {}} />)
    const save = screen.getByRole('button', { name: 'Remove from saved' })
    expect(save).toHaveAttribute('aria-pressed', 'true')
  })

  it('calls onSave on click and hides the save button without a handler', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    const { unmount } = renderWithI18n(
      <PostActions liked={false} likesCount={0} commentsCount={0} saved={false} onSave={onSave} />,
    )
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSave).toHaveBeenCalledTimes(1)
    unmount()
    renderWithI18n(<PostActions liked={false} likesCount={0} commentsCount={0} saved={false} />)
    expect(screen.queryByRole('button', { name: /Save|saved/ })).toBeNull()
  })

  it('calls onShare on click and hides the share button without a handler', async () => {
    const user = userEvent.setup()
    const onShare = vi.fn()
    const { unmount } = renderWithI18n(
      <PostActions liked={false} likesCount={0} commentsCount={0} saved={false} onShare={onShare} />,
    )
    await user.click(screen.getByRole('button', { name: 'Share' }))
    expect(onShare).toHaveBeenCalledTimes(1)
    unmount()
    renderWithI18n(<PostActions liked={false} likesCount={0} commentsCount={0} saved={false} />)
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull()
  })

  it('renders extra actions passed through the actions slot', () => {
    renderWithI18n(
      <PostActions
        liked={false}
        likesCount={0}
        commentsCount={0}
        saved={false}
        actions={<button type="button">Repost</button>}
      />,
    )
    expect(screen.getByRole('button', { name: 'Repost' })).toBeInTheDocument()
  })

  it('renders no like, save or share controls when only the counters are given', () => {
    renderWithI18n(<PostActions liked={false} likesCount={7} commentsCount={2} saved={false} />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.getByRole('img', { name: '2 comments' })).toBeInTheDocument()
  })
})
