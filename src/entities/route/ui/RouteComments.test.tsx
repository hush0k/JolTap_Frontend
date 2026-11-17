import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { renderWithI18n } from '@/shared/lib/testing'
import { routeLocales } from '../locales'
import type { RouteComment } from '../model/types'
import { RouteComments } from './RouteComments'

const makeComments = (n: number): RouteComment[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `c${i + 1}`,
    author: { id: `u${i}`, displayName: `Author ${i + 1}`, username: `author${i + 1}`, avatarUrl: null },
    text: `Comment text ${i + 1}`,
    createdAt: '2026-09-20T10:00:00Z',
  }))

const render = (ui: React.ReactElement) => renderWithI18n(ui, { route: routeLocales.en })

function Controlled({ comments, count }: { comments: RouteComment[]; count: number }) {
  const [open, setOpen] = useState(false)
  return <RouteComments comments={comments} count={count} open={open} onToggle={() => setOpen((v) => !v)} />
}

describe('RouteComments', () => {
  it('renders nothing when there are no comments at all', () => {
    const { container } = render(<RouteComments comments={[]} count={0} open={false} onToggle={() => {}} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the total count on the link while collapsed and no list', () => {
    render(<RouteComments comments={makeComments(5)} count={5} open={false} onToggle={() => {}} />)
    const toggle = screen.getByRole('button', { name: 'View all comments (5)' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Comment text 1')).not.toBeInTheDocument()
  })

  it('shows a toggle with count but no list when the comments array is empty', () => {
    render(<RouteComments comments={[]} count={4} open={false} onToggle={() => {}} />)
    expect(screen.getByRole('button', { name: 'View all comments (4)' })).toBeInTheDocument()
  })

  it('shows the first three comments when opened and loads more on click', async () => {
    const user = userEvent.setup()
    render(<Controlled comments={makeComments(5)} count={5} />)
    await user.click(screen.getByRole('button', { name: 'View all comments (5)' }))
    expect(screen.getByRole('button', { name: 'Hide comments' })).toHaveAttribute('aria-expanded', 'true')
    const list = screen.getByRole('list')
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByText('Comment text 3')).toBeInTheDocument()
    expect(screen.queryByText('Comment text 4')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Show more comments' }))
    expect(within(list).getAllByRole('listitem')).toHaveLength(5)
    expect(screen.queryByRole('button', { name: 'Show more comments' })).not.toBeInTheDocument()
  })

  it('does not show load more when all comments fit in one page', async () => {
    const user = userEvent.setup()
    render(<Controlled comments={makeComments(2)} count={2} />)
    await user.click(screen.getByRole('button', { name: 'View all comments (2)' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Show more comments' })).not.toBeInTheDocument()
  })

  it('calls onToggle when the toggle is pressed and reads Hide while open', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    render(<RouteComments comments={makeComments(1)} count={1} open onToggle={onToggle} />)
    const hide = screen.getByRole('button', { name: 'Hide comments' })
    expect(hide).toHaveAttribute('aria-expanded', 'true')
    await user.click(hide)
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('shows author name and comment text', () => {
    render(<RouteComments comments={makeComments(1)} count={1} open onToggle={() => {}} />)
    expect(screen.getByText('Author 1')).toBeInTheDocument()
    expect(screen.getByText('Comment text 1')).toBeInTheDocument()
  })

  it('shows a "3 of N" progress counter for the visible comments', async () => {
    const user = userEvent.setup()
    render(<Controlled comments={makeComments(5)} count={5} />)
    await user.click(screen.getByRole('button', { name: 'View all comments (5)' }))
    expect(screen.getByText('3 of 5')).toBeInTheDocument()
  })
})
