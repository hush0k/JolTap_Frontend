import { fireEvent, render, screen, within } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it, vi } from 'vitest'
import { commonLocales } from '@/shared/config'
import { userLocales } from '../locales'
import type { UserDto } from '../model/types'
import { UserCard, type UserCardProps } from './UserCard'

const createI18n = (lng: 'en' | 'ru' | 'kk') => {
  const i18n = createInstance()
  void i18n.use(initReactI18next).init({
    lng,
    resources: {
      [lng]: { user: userLocales[lng], common: commonLocales[lng] },
    },
    interpolation: { escapeValue: false },
  })
  return i18n
}

const i18n = createI18n('en')

const renderUi = (ui: React.ReactElement, instance = i18n) =>
  render(<I18nextProvider i18n={instance}>{ui}</I18nextProvider>)

const aigerim: UserDto = {
  id: 'u1',
  username: 'aigerim',
  displayName: 'Aigerim Sadykova',
  avatarUrl: null,
  rank: { level: 4 },
  points: 0,
  followersCount: 1280,
  followingCount: 143,
  routesCount: 36,
}

const withUser = (overrides: Partial<UserDto>): UserDto => ({ ...aigerim, ...overrides })

const renderCard = (props: Partial<UserCardProps> = {}, instance = i18n) =>
  renderUi(<UserCard user={aigerim} {...props} />, instance)

// Stat block: the number and its label sit in the same wrapper element.
const statOf = (label: string) => screen.getByText(label).parentElement as HTMLElement

describe('UserCard', () => {
  describe('without a rank', () => {
    it.each(['compact', 'full'] as const)('%s variant shows no rank chip', (variant) => {
      renderCard({ variant, user: withUser({ rank: null }) })
      expect(screen.getByText('Aigerim Sadykova')).toBeInTheDocument()
      expect(screen.queryByText('Pathfinder')).not.toBeInTheDocument()
    })
  })

  describe('compact variant', () => {
    it('shows the display name and the rank level', () => {
      renderCard({ variant: 'compact' })
      expect(screen.getByText('Aigerim Sadykova')).toBeInTheDocument()
      expect(screen.getByText('Pathfinder')).toBeInTheDocument()
    })

    it('does not show the stats or the @username', () => {
      renderCard({ variant: 'compact' })
      expect(screen.queryByText('@aigerim')).not.toBeInTheDocument()
      expect(screen.queryByText('followers')).not.toBeInTheDocument()
      expect(screen.queryByText(/^1\D?280$/)).not.toBeInTheDocument()
    })

    it('is the default variant', () => {
      renderCard()
      expect(screen.queryByText('@aigerim')).not.toBeInTheDocument()
      expect(screen.queryByText('followers')).not.toBeInTheDocument()
    })

    it('does not render the rank slot', () => {
      renderCard({ variant: 'compact', rankSlot: <p>Progress block</p> })
      expect(screen.queryByText('Progress block')).not.toBeInTheDocument()
    })
  })

  describe('full variant', () => {
    it('shows the name as a heading with the @username under it', () => {
      renderCard({ variant: 'full' })
      expect(screen.getByRole('heading', { level: 3, name: 'Aigerim Sadykova' })).toBeInTheDocument()
      expect(screen.getByText('@aigerim')).toBeInTheDocument()
    })

    it('shows the routes, followers and following counts with labels', () => {
      renderCard({ variant: 'full' })
      expect(statOf('routes')).toHaveTextContent('36routes')
      expect(statOf('followers')).toHaveTextContent(/^1\D?280followers$/)
      expect(statOf('following')).toHaveTextContent('143following')
    })

    it('shows the rank chip with the rank title', () => {
      renderCard({ variant: 'full' })
      expect(screen.getByText('Pathfinder')).toBeInTheDocument()
      expect(screen.getByText('Pathfinder')).toBeInTheDocument()
    })

    it('renders the rank slot below the rank chip', () => {
      renderCard({ variant: 'full', rankSlot: <p>Progress block</p> })
      expect(screen.getByText('Progress block')).toBeInTheDocument()
    })

    it('uses singular labels for a count of one', () => {
      renderCard({
        variant: 'full',
        user: withUser({ followersCount: 1, followingCount: 1, routesCount: 1 }),
      })
      expect(statOf('follower')).toHaveTextContent('1follower')
      expect(statOf('following')).toHaveTextContent('1following')
      expect(statOf('route')).toHaveTextContent('1route')
    })

    it('renders zero counts as "0"', () => {
      renderCard({
        variant: 'full',
        user: withUser({ followersCount: 0, followingCount: 0, routesCount: 0 }),
      })
      expect(statOf('followers')).toHaveTextContent('0followers')
      expect(statOf('following')).toHaveTextContent('0following')
      expect(statOf('routes')).toHaveTextContent('0routes')
    })

    it('shows 0 routes when routesCount is missing', () => {
      const withoutRoutes: UserDto = { ...aigerim }
      delete withoutRoutes.routesCount
      renderCard({ variant: 'full', user: withoutRoutes })
      expect(statOf('routes')).toHaveTextContent('0routes')
    })

    it('uses Russian plural forms for the stat labels', () => {
      renderCard(
        { variant: 'full', user: withUser({ followersCount: 2, followingCount: 5, routesCount: 21 }) },
        createI18n('ru'),
      )
      expect(statOf('подписчика')).toHaveTextContent('2подписчика')
      expect(statOf('подписок')).toHaveTextContent('5подписок')
      expect(statOf('маршрут')).toHaveTextContent('21маршрут')
    })
  })

  describe('avatar', () => {
    it('shows initials when there is no photo', () => {
      renderCard()
      const avatar = screen.getByRole('img', { name: 'Aigerim Sadykova' })
      expect(avatar).toHaveTextContent('AS')
      expect(avatar.querySelector('img')).toBeNull()
    })

    it('shows the photo when avatarUrl is set', () => {
      const { container } = renderCard({ user: withUser({ avatarUrl: '/photos/aigerim.jpg' }) })
      expect(container.querySelector('img')).toHaveAttribute('src', '/photos/aigerim.jpg')
      expect(screen.queryByText('AS')).not.toBeInTheDocument()
    })

    it('falls back to initials when the photo fails to load', () => {
      const { container } = renderCard({ user: withUser({ avatarUrl: '/broken.jpg' }) })
      fireEvent.error(container.querySelector('img')!)
      expect(container.querySelector('img')).not.toBeInTheDocument()
      expect(screen.getByRole('img', { name: 'Aigerim Sadykova' })).toHaveTextContent('AS')
    })

    it('shows the new photo when avatarUrl changes after a failed load', () => {
      const { container, rerender } = renderUi(
        <UserCard user={withUser({ avatarUrl: '/broken.jpg' })} />,
      )
      fireEvent.error(container.querySelector('img')!)
      expect(screen.getByRole('img', { name: 'Aigerim Sadykova' })).toHaveTextContent('AS')

      rerender(
        <I18nextProvider i18n={i18n}>
          <UserCard user={withUser({ avatarUrl: '/fixed.jpg' })} />
        </I18nextProvider>,
      )
      expect(container.querySelector('img')).toHaveAttribute('src', '/fixed.jpg')
    })

    it('shows the username and its initial when there is no displayName', () => {
      renderCard({ user: withUser({ displayName: null, username: 'nomad_dan', avatarUrl: null }) })
      expect(screen.getByText('nomad_dan')).toBeInTheDocument()
      expect(screen.getByRole('img', { name: 'nomad_dan' })).toHaveTextContent('N')
    })

    it('uses the username when the displayName is only whitespace', () => {
      renderCard({ variant: 'full', user: withUser({ displayName: '   ', username: 'tengri' }) })
      expect(screen.getByRole('heading', { name: 'tengri' })).toBeInTheDocument()
    })
  })

  describe('interactive target', () => {
    it('renders the name as a link when href is given', () => {
      renderCard({ href: '/users/u1' })
      const link = screen.getByRole('link', { name: 'Aigerim Sadykova profile' })
      expect(link).toHaveAttribute('href', '/users/u1')
    })

    it('calls onClick when the link is clicked', () => {
      const onClick = vi.fn()
      // Hash href: jsdom does not implement real navigation for anchor clicks.
      renderCard({ href: '#u1', onClick })
      fireEvent.click(screen.getByRole('link', { name: 'Aigerim Sadykova profile' }))
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('renders the name as a button when only onClick is given', () => {
      const onClick = vi.fn()
      renderCard({ onClick })
      const button = screen.getByRole('button', { name: 'Aigerim Sadykova profile' })
      expect(screen.queryByRole('link')).not.toBeInTheDocument()
      fireEvent.click(button)
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('renders plain text and no link or button when neither href nor onClick is given', () => {
      renderCard()
      expect(screen.queryByRole('link')).not.toBeInTheDocument()
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
      expect(screen.getByText('Aigerim Sadykova')).toBeInTheDocument()
    })

    it('labels the link with the translated profile label in Russian', () => {
      renderCard({ href: '/users/u1' }, createI18n('ru'))
      expect(screen.getByRole('link', { name: 'Профиль Aigerim Sadykova' })).toBeInTheDocument()
    })
  })

  describe('actions slot', () => {
    it('renders the actions next to the card, not inside the link', () => {
      renderCard({ href: '/users/u1', actions: <button type="button">Follow</button> })
      const follow = screen.getByRole('button', { name: 'Follow' })
      expect(follow.closest('a')).toBeNull()
      expect(screen.getByRole('link', { name: 'Aigerim Sadykova profile' })).not.toContainElement(follow)
    })

    it('does not put the actions inside the button target either', () => {
      const onClick = vi.fn()
      renderCard({ onClick, actions: <button type="button">Follow</button> })
      const name = screen.getByRole('button', { name: 'Aigerim Sadykova profile' })
      expect(within(name).queryByRole('button', { name: 'Follow' })).not.toBeInTheDocument()
    })

    it('runs only the action handler when an action is clicked', () => {
      const onCardClick = vi.fn()
      const onFollow = vi.fn()
      renderCard({
        href: '/users/u1',
        onClick: onCardClick,
        actions: <button type="button" onClick={onFollow}>Follow</button>,
      })
      fireEvent.click(screen.getByRole('button', { name: 'Follow' }))
      expect(onFollow).toHaveBeenCalledTimes(1)
      expect(onCardClick).not.toHaveBeenCalled()
    })

    it('renders actions in the full variant too', () => {
      renderCard({ variant: 'full', actions: <button type="button">Follow</button> })
      expect(screen.getByRole('button', { name: 'Follow' })).toBeInTheDocument()
    })

    it('renders no actions wrapper content when actions are omitted', () => {
      renderCard({ href: '/users/u1' })
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })
  })
})
