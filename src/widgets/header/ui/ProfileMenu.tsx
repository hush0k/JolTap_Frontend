import { LogOut, Settings, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useSignOut } from '@/features/auth'

const item =
  'flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 text-left text-body-sm font-semibold hover:bg-surface-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring'

type ProfileMenuProps = {
  id: string
  onClose: () => void
}

// Dropdown under the profile pill: the profile page and signing out
export function ProfileMenu({ id, onClose }: ProfileMenuProps) {
  const { t } = useTranslation('header')
  const navigate = useNavigate()
  const signOut = useSignOut()

  return (
    <div
      id={id}
      role="menu"
      aria-label={t('header.menuLabel')}
      className="absolute right-0 top-full z-20 mt-1 w-56 overflow-hidden rounded-md bg-card py-1 shadow-raised"
    >
      <button
        type="button"
        role="menuitem"
        autoFocus
        onClick={() => {
          onClose()
          void navigate('/profile')
        }}
        className={`${item} text-ink`}
      >
        <User aria-hidden className="size-4" />
        {t('header.profile')}
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose()
          void navigate('/settings')
        }}
        className={`${item} text-ink`}
      >
        <Settings aria-hidden className="size-4" />
        {t('header.settings')}
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose()
          signOut()
        }}
        className={`${item} text-danger`}
      >
        <LogOut aria-hidden className="size-4" />
        {t('header.logout')}
      </button>
    </div>
  )
}
