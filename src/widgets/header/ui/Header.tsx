import { Plus } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useNavigate } from 'react-router'
import { IconButton } from '@/shared/ui/IconButton'
import { SearchInput } from '@/shared/ui/SearchInput'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ProfileLink } from './ProfileLink'
import { ThemeToggle } from './ThemeToggle'

const navItems = [
  { to: '/', labelKey: 'header.feed', end: true },
  { to: '/routes', labelKey: 'header.routes', end: false },
  { to: '/friends', labelKey: 'header.friends', end: false },
  { to: '/rating', labelKey: 'header.rating', end: false },
] as const

const linkBase =
  'inline-flex h-10 items-center rounded-full px-3.5 text-button transition motion-reduce:transition-none'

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
    <header className="hidden h-[72px] border-b border-hairline bg-surface lg:block">
      <div className="mx-auto flex h-full max-w-[1280px] items-center gap-6 px-8">
        <Link to="/" className="text-[22px] font-semibold tracking-[-0.2px] text-ink">
          {t('header.logo')}
        </Link>
        <form role="search" onSubmit={onSearch} className="w-[260px]">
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
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `${linkBase} ${isActive ? 'bg-active-bg text-active-ink' : 'text-ink hover:bg-surface-soft'}`
                  }
                >
                  {t(item.labelKey)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <IconButton
            icon={Plus}
            variant="accent"
            shape="round"
            size="lg"
            aria-label={t('header.newRoute')}
            onClick={() => void navigate('/routes/new')}
          />
          <span aria-hidden className="mx-1 h-7 w-px bg-hairline" />
          <ProfileLink />
        </div>
      </div>
    </header>
  )
}
