import { Bell, Plus } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useMatch, useNavigate } from 'react-router'
import { CounterBadge } from '@/shared/ui/CounterBadge'
import { IconButton } from '@/shared/ui/IconButton'
import { Logo } from '@/shared/ui/Logo'
import { SearchInput } from '@/shared/ui/SearchInput'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ProfileLink } from './ProfileLink'
import { ThemeToggle } from './ThemeToggle'

const navItems = [
  { to: '/', labelKey: 'header.feed', end: true },
  { to: '/companions', labelKey: 'header.companions', end: false },
  { to: '/routes', labelKey: 'header.routes', end: false },
  { to: '/friends', labelKey: 'header.friends', end: false },
  { to: '/rating', labelKey: 'header.rating', end: false },
] as const

const linkBase =
  'inline-flex h-10 items-center rounded-field px-2.25 text-button transition motion-reduce:transition-none'

// Nav pill; /routes stays inactive on /routes/new (the "+" button owns that page) but active on /routes/123
function NavItem({ to, end, label }: { to: string; end: boolean; label: string }) {
  const matches = useMatch({ path: to, end })
  const onNewRoute = useMatch('/routes/new')
  const isActive = matches !== null && !(to === '/routes' && onNewRoute !== null)
  return (
    <Link
      to={to}
      aria-current={isActive ? 'page' : undefined}
      className={`${linkBase} ${isActive ? 'bg-active-bg text-active-ink' : 'text-ink hover:bg-surface-soft'}`}
    >
      {label}
    </Link>
  )
}

// Desktop header; below lg it is hidden (the bottom tab bar takes over)
export function Header() {
  const { t } = useTranslation('header')
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const onSearch = (event: FormEvent) => {
    event.preventDefault()
    const q = query.trim()
    if (q) void navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <header className="sticky top-0 z-20 hidden h-18 border-b border-hairline bg-surface lg:block">
      <div className="mx-auto flex h-full max-w-app items-center gap-3.5 px-6">
        <Link to="/" aria-label={t('header.logo')} className="rounded-field">
          <Logo />
        </Link>
        <form role="search" onSubmit={onSearch} className="w-65">
          <SearchInput
            size="sm"
            name="q"
            label={t('header.search')}
            placeholder={t('header.searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>
        <nav aria-label={t('header.nav')}>
          <ul className="flex items-center gap-0.5">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavItem to={item.to} end={item.end} label={t(item.labelKey)} />
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <LanguageSwitcher />
          <ThemeToggle />
          <div className="relative">
            <IconButton icon={Bell} variant="bordered" size="lg" aria-label={t('header.notifications')} />
            <CounterBadge count={3} className="absolute -right-1 -top-1 h-4.5! min-w-4.5! ring-surface!" />
          </div>
          <IconButton
            icon={Plus}
            variant="accent"
            size="lg"
            aria-label={t('header.newRoute')}
            to="/routes/new"
          />
          <ProfileLink />
        </div>
      </div>
    </header>
  )
}
