import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithI18n as renderI18n } from '@/shared/lib/testing'
import { postFixtures } from '../api/mocks'
import { postLocales } from '../locales'
import { PostHeader } from './PostHeader'

const renderWithI18n = (ui: ReactElement) => renderI18n(ui, { post: postLocales.en })
// p-one: author has no displayName, so the username is shown; rank Newcomer, level 1
const post = postFixtures.find((p) => p.id === 'p-one')!
// p-three: author Aigerim Sadykova, rank Explorer, level 4
const namedPost = postFixtures.find((p) => p.id === 'p-three')!

describe('PostHeader', () => {
  it('shows the author username when there is no display name', () => {
    renderWithI18n(<PostHeader post={post} />)
    expect(screen.getByText(post.author.username)).toBeInTheDocument()
  })

  it('shows the display name when the author has one', () => {
    renderWithI18n(<PostHeader post={namedPost} />)
    expect(screen.getByText('Aigerim Sadykova')).toBeInTheDocument()
  })

  it('shows the rank title and level', () => {
    renderWithI18n(<PostHeader post={namedPost} />)
    expect(screen.getByText('Explorer')).toBeInTheDocument()
    expect(screen.getByText('LVL 4 / 5')).toBeInTheDocument()
  })

  it('marks the publication time with a machine-readable datetime', () => {
    const { container } = renderWithI18n(<PostHeader post={post} />)
    expect(container.querySelector('time')).toHaveAttribute('datetime', post.createdAt)
  })

  it('has no profile button without onAuthorClick', () => {
    renderWithI18n(<PostHeader post={namedPost} />)
    expect(screen.queryByRole('button', { name: /profile/i })).toBeNull()
  })

  it('opens the author profile through a named button when onAuthorClick is given', async () => {
    const user = userEvent.setup()
    const onAuthorClick = vi.fn()
    renderWithI18n(<PostHeader post={namedPost} onAuthorClick={onAuthorClick} />)
    await user.click(screen.getByRole('button', { name: 'Aigerim Sadykova profile' }))
    expect(onAuthorClick).toHaveBeenCalledTimes(1)
  })

  it('has no More button without onMoreClick', () => {
    renderWithI18n(<PostHeader post={post} />)
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull()
  })

  it('renders the More button when onMoreClick is given', async () => {
    const user = userEvent.setup()
    const onMoreClick = vi.fn()
    renderWithI18n(<PostHeader post={post} onMoreClick={onMoreClick} />)
    await user.click(screen.getByRole('button', { name: 'More' }))
    expect(onMoreClick).toHaveBeenCalledTimes(1)
  })

  it('does not draw an empty More button for a moreSlot without a handler', () => {
    renderWithI18n(<PostHeader post={post} moreSlot={<i>slot</i>} />)
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull()
    expect(screen.getByText('slot')).toBeInTheDocument()
  })
})
