import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { renderWithI18n } from '@/shared/lib/testing'
import { bottomTabBarLocales } from '../locales'
import { BottomTabBar } from './BottomTabBar'

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

const renderBar = (path = '/', badge?: number) =>
  renderWithI18n(
    <MemoryRouter initialEntries={[path]}>
      <BottomTabBar friendsBadge={badge} />
      <Where />
    </MemoryRouter>,
    { bottomTabBar: bottomTabBarLocales.en },
  )

// The plus button is renamed to "Close menu" while the menu is open
const plus = () => screen.getByRole('button', { name: /^(Create|Close menu)$/ })

describe('BottomTabBar', () => {
  it('marks only the tab of the current page', () => {
    renderBar('/search')
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('navigation', { name: 'Main navigation' }).querySelectorAll('[aria-current]')).toHaveLength(1)
  })

  it('shows the companions badge in the accessible name', () => {
    renderBar('/', 3)
    expect(screen.getByRole('link', { name: 'Companions, 3 new' })).toBeInTheDocument()
  })

  it('opens and closes the create menu with the plus button', async () => {
    const user = userEvent.setup()
    renderBar()
    expect(plus()).toHaveAttribute('aria-expanded', 'false')
    await user.click(plus())
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getAllByRole('menuitem').map((i) => i.textContent)).toEqual(['Route', 'Post', 'Drafts', 'Find companions'])
    await user.click(screen.getByRole('button', { name: 'Close menu' }))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('closes on Escape and returns focus to the plus button', async () => {
    const user = userEvent.setup()
    renderBar()
    await user.click(plus())
    expect(screen.getAllByRole('menuitem')[0]).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(plus()).toHaveFocus()
  })

  it('closes on Tab without pulling focus back to the plus button', async () => {
    const user = userEvent.setup()
    renderBar()
    await user.click(plus())
    await user.keyboard('{Tab}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(plus()).not.toHaveFocus()
  })

  it('closes on a click outside', async () => {
    const user = userEvent.setup()
    renderBar()
    await user.click(plus())
    await user.click(screen.getByTestId('where'))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('navigates from a menu item and closes the menu', async () => {
    const user = userEvent.setup()
    renderBar()
    await user.click(plus())
    await user.click(screen.getByRole('menuitem', { name: 'Route' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/routes/new')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
  it('shows the companions count on the badge and hides it at zero', () => {
    const { unmount } = renderBar('/', 3)
    expect(screen.getByText('3')).toBeInTheDocument()
    unmount()
    renderBar('/', 0)
    expect(screen.getByRole('link', { name: 'Companions' })).toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('marks the open menu with aria-expanded and aria-controls', async () => {
    const user = userEvent.setup()
    renderBar()
    await user.click(plus())
    expect(plus()).toHaveAttribute('aria-expanded', 'true')
    expect(plus()).toHaveAttribute('aria-controls', screen.getByRole('menu').id)
  })

  it('moves focus through menu items with arrow keys and wraps around', async () => {
    const user = userEvent.setup()
    renderBar()
    await user.click(plus())
    const [route, post, drafts, companions] = screen.getAllByRole('menuitem')
    expect(route).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(post).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(drafts).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(companions).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(route).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(companions).toHaveFocus()
  })

  it('moves focus to the last menu item on ArrowUp from the plus button', async () => {
    const user = userEvent.setup()
    renderBar()
    await user.click(plus())
    act(() => plus().focus())
    expect(plus()).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(screen.getAllByRole('menuitem')[3]).toHaveFocus()
  })

  it('opens the chosen item with the keyboard', async () => {
    const user = userEvent.setup()
    renderBar()
    await user.click(plus())
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}')
    expect(screen.getByTestId('where')).toHaveTextContent('/friends')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})
