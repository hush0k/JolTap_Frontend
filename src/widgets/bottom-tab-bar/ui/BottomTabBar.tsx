import { House, Search, User, Users, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { CounterBadge } from '@/shared/ui/CounterBadge'
import { PlusMenu } from './PlusMenu'

type Tab = { to: string; labelKey: 'tabBar.home' | 'tabBar.search' | 'tabBar.friends' | 'tabBar.profile'; Icon: LucideIcon; end?: boolean; badge?: boolean }

const leftTabs: Tab[] = [
  { to: '/', labelKey: 'tabBar.home', Icon: House, end: true },
  { to: '/search', labelKey: 'tabBar.search', Icon: Search },
]
const rightTabs: Tab[] = [
  { to: '/friends', labelKey: 'tabBar.friends', Icon: Users, badge: true },
  { to: '/profile', labelKey: 'tabBar.profile', Icon: User },
]

type BottomTabBarProps = {
  // Number of new companions shown on the badge; the real source is not wired yet
  friendsBadge?: number
}

// Mobile navigation; hidden from lg up where the header takes over
export function BottomTabBar({ friendsBadge = 0 }: BottomTabBarProps) {
  const { t } = useTranslation('bottomTabBar')

  const renderTab = ({ to, labelKey, Icon, end, badge }: Tab) => {
    const count = badge ? friendsBadge : 0
    return (
      <NavLink
        key={to}
        to={to}
        end={end}
        aria-label={count > 0 ? t('tabBar.friendsWithBadge', { count }) : undefined}
        className={({ isActive }) =>
          `group flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-md text-counter focus-visible:-outline-offset-4 ${
            isActive ? 'text-ink' : 'text-ink-muted'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={`relative flex h-8 w-14 items-center justify-center rounded-pill transition motion-reduce:transition-none group-active:scale-95 ${
                isActive ? 'bg-active-bg text-active-ink' : 'group-hover:bg-surface-soft'
              }`}
            >
              <Icon aria-hidden="true" size={24} strokeWidth={1.8} fill={isActive ? 'currentColor' : 'none'} />
              {count > 0 && <CounterBadge count={count} aria-hidden="true" className="absolute -top-1 right-0.5" />}
            </span>
            {t(labelKey)}
          </>
        )}
      </NavLink>
    )
  }

  return (
    <nav
      aria-label={t('tabBar.nav')}
      className="fixed inset-x-0 bottom-0 z-20 flex items-start border-t border-hairline bg-surface px-1.5 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {leftTabs.map(renderTab)}
      <PlusMenu />
      {rightTabs.map(renderTab)}
    </nav>
  )
}
