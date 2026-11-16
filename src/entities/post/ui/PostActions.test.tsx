import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { postLocales } from '../locales'
import { PostActions } from './PostActions'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { post: postLocales.en })

describe('PostActions', () => {
  it('shows the comment count as a labelled image when there is no comments handler', () => {
    renderWithI18n(<PostActions commentsCount={1} />)
    expect(screen.getByRole('img', { name: '1 comment' })).toHaveTextContent('1')
    expect(screen.queryByRole('button', { name: 'Open comments' })).toBeNull()
  })

  it('opens comments through a button when onCommentsClick is given', async () => {
    const user = userEvent.setup()
    const onCommentsClick = vi.fn()
    renderWithI18n(<PostActions commentsCount={4} onCommentsClick={onCommentsClick} />)
    await user.click(screen.getByRole('button', { name: 'Open comments' }))
    expect(onCommentsClick).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Open comments' })).toHaveTextContent('4')
  })

  it('uses the plural comment label for several comments and the zero form for none', () => {
    const { unmount } = renderWithI18n(<PostActions commentsCount={0} />)
    expect(screen.getByRole('img', { name: '0 comments' })).toBeInTheDocument()
    unmount()
    renderWithI18n(<PostActions commentsCount={3} />)
    expect(screen.getByRole('img', { name: '3 comments' })).toBeInTheDocument()
  })

  it('renders the like slot before comments and the save slot after the extra actions', () => {
    renderWithI18n(
      <PostActions
        commentsCount={2}
        likeSlot={<button type="button">Like slot</button>}
        saveSlot={<button type="button">Save slot</button>}
        actions={<button type="button">Repost</button>}
      />,
    )
    const order = [
      screen.getByRole('button', { name: 'Like slot' }),
      screen.getByRole('img', { name: '2 comments' }),
      screen.getByRole('button', { name: 'Repost' }),
      screen.getByRole('button', { name: 'Save slot' }),
    ]
    for (let i = 0; i < order.length - 1; i++) {
      expect(order[i].compareDocumentPosition(order[i + 1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  it('calls onShare on click and hides the share button without a handler', async () => {
    const user = userEvent.setup()
    const onShare = vi.fn()
    const { unmount } = renderWithI18n(<PostActions commentsCount={0} onShare={onShare} />)
    await user.click(screen.getByRole('button', { name: 'Share' }))
    expect(onShare).toHaveBeenCalledTimes(1)
    unmount()
    renderWithI18n(<PostActions commentsCount={0} />)
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull()
  })

  it('renders no buttons when no slots or handlers are given', () => {
    renderWithI18n(<PostActions commentsCount={2} />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.getByRole('img', { name: '2 comments' })).toBeInTheDocument()
  })
})
