import { Bell, LogOut, ShieldCheck, Trophy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useSignOut } from '@/features/auth'
import { Logo } from '@/shared/ui/Logo'
import { CounterBadge } from '@/shared/ui/CounterBadge'

const iconLink =
  'relative inline-flex size-11 items-center justify-center rounded-full text-ink transition active:bg-surface-soft motion-reduce:transition-none'

// TODO: replace with the real unread count once the notifications API exists
const UNREAD_STUB = 5

// Mobile top bar; from lg the desktop Header takes over
export function MobileTopBar() {
  const { t } = useTranslation('mobileTopBar')
  const signOut = useSignOut()
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-surface pl-4 pr-1 lg:hidden">
      <Link
        to="/"
        aria-label={t('mobileTopBar.logo')}
        className="-ml-2 inline-flex h-11 items-center rounded-xl px-2 active:bg-surface-soft"
      >
        <Logo />
      </Link>
      <div className="flex items-center">
        <button type="button" aria-label={t('mobileTopBar.notifications')} className={iconLink}>
          <Bell size={24} strokeWidth={1.8} aria-hidden />
          <CounterBadge count={UNREAD_STUB} className="absolute left-6 top-1" />
        </button>
        <Link to="/ranks" aria-label={t('mobileTopBar.ranks')} className={iconLink}>
          <ShieldCheck size={24} strokeWidth={1.8} aria-hidden />
        </Link>
        <Link to="/rating" aria-label={t('mobileTopBar.rating')} className={iconLink}>
          <Trophy size={24} strokeWidth={1.8} aria-hidden />
        </Link>
        <button type="button" aria-label={t('mobileTopBar.logout')} onClick={signOut} className={`${iconLink} text-danger`}>
          <LogOut size={24} strokeWidth={1.8} aria-hidden />
        </button>
      </div>
    </header>
  )
}
