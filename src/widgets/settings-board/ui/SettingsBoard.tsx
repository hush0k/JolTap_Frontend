import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, LogOut, Sun, User, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { displayNameOf, useCurrentUser } from '@/entities/user'
import { DeleteAccountButton, PersonalDataForm } from '@/features/account-settings'
import { LanguagePicker, ThemePicker } from '@/features/appearance-settings'
import { LogoutDialog } from '@/features/auth'
import { Avatar } from '@/shared/ui/Avatar'

export type SettingsSection = 'account' | 'appearance'

type SettingsBoardProps = {
  // Section from the URL; without it a phone shows the list and the desktop shows the account
  section?: SettingsSection
}

const sections: { id: SettingsSection; icon: LucideIcon }[] = [
  { id: 'account', icon: User },
  { id: 'appearance', icon: Sun },
]

const card = 'overflow-hidden rounded-md bg-card shadow-card'
const focus = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring'

export function SettingsBoard({ section }: SettingsBoardProps) {
  const { t } = useTranslation('settingsBoard')
  const [logoutOpen, setLogoutOpen] = useState(false)
  const user = useCurrentUser().data
  const active: SettingsSection = section ?? 'account'
  const titles = { account: t('settingsBoard.account'), appearance: t('settingsBoard.appearance') }
  const hints = { account: t('settingsBoard.accountHint'), appearance: t('settingsBoard.appearanceHint') }
  const name = user ? displayNameOf(user) : ''

  const logoutRow = (
    <button
      type="button"
      onClick={() => setLogoutOpen(true)}
      className={`flex min-h-12 w-full cursor-pointer items-center gap-3 px-4 text-left text-body font-semibold text-ink hover:bg-surface-soft ${focus}`}
    >
      <LogOut aria-hidden size={20} />
      {t('settingsBoard.logout')}
    </button>
  )

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-4 lg:py-6">
      <h1 className={`text-page-title text-ink ${section ? 'hidden lg:block' : ''}`}>{t('settingsBoard.title')}</h1>

      <div className="mt-3 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* Phone: the list of sections (no section picked). Desktop: always the side menu. */}
        <nav aria-label={t('settingsBoard.nav')} className={`${section ? 'hidden lg:flex' : 'flex'} flex-col gap-4`}>
          {user && (
            <Link to="/profile" className={`${card} flex items-center gap-3 p-4 lg:hidden ${focus}`}>
              <Avatar src={user.avatarUrl ?? undefined} alt={name || user.username} size={56} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-card-title text-ink">{name || user.username}</span>
                <span className="truncate text-body-sm text-ink-muted">@{user.username}</span>
              </span>
              <span className="text-body-sm font-semibold text-active-ink">{t('settingsBoard.toProfile')}</span>
              <ChevronRight aria-hidden size={18} className="text-ink-muted" />
            </Link>
          )}

          <ul className={`${card} lg:p-2`}>
            {sections.map(({ id, icon: Icon }) => (
              <li key={id} className="border-b border-hairline last:border-b-0 lg:border-b-0">
                <Link
                  to={`/settings/${id}`}
                  aria-current={section || id !== 'account' ? (section === id ? 'page' : undefined) : 'page'}
                  className={`flex min-h-14 items-center gap-3 px-4 hover:bg-surface-soft lg:min-h-12 lg:rounded-md ${focus} ${active === id ? 'lg:bg-active-bg lg:text-active-ink' : 'text-ink'}`}
                >
                  <Icon aria-hidden size={20} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-body font-semibold">{titles[id]}</span>
                    <span className="text-body-sm text-ink-muted lg:hidden">{hints[id]}</span>
                  </span>
                  <ChevronRight aria-hidden size={18} className="text-ink-muted lg:hidden" />
                </Link>
              </li>
            ))}
            <li className="hidden border-t border-hairline lg:mx-2 lg:mt-1 lg:block lg:pt-1">{logoutRow}</li>
          </ul>

          <div className={`${card} lg:hidden`}>{logoutRow}</div>
          <div className="lg:hidden"><DeleteAccountButton /></div>
        </nav>

        {/* Phone: the picked section with a back arrow. Desktop: always the active section. */}
        <section className={`${section ? 'flex' : 'hidden lg:flex'} min-w-0 flex-col gap-4`}>
          <header className={`flex items-center gap-2 ${active === 'account' ? 'lg:hidden' : ''}`}>
            <Link
              to="/settings"
              aria-label={t('settingsBoard.back')}
              className="-ml-2 inline-flex size-11 items-center justify-center rounded-full text-ink active:bg-surface-soft lg:hidden"
            >
              <ChevronLeft aria-hidden size={24} />
            </Link>
            <div className="min-w-0">
              <h2 className="text-title text-ink lg:text-page-title">{titles[active]}</h2>
              <p className="hidden text-body text-ink-muted lg:block">{hints[active]}</p>
            </div>
          </header>

          {active === 'account' ? (
            <>
              <PersonalDataForm
                header={
                  // Desktop only: inside the white card; a phone keeps the header with the back arrow above
                  <div className="mb-3 hidden lg:block">
                    <h2 className="text-page-title text-ink">{titles.account}</h2>
                    <p className="text-body text-ink-muted">{hints.account}</p>
                  </div>
                }
                footer={
                  <div className="mt-3 hidden border-t border-hairline pt-4 lg:block">
                    <DeleteAccountButton />
                  </div>
                }
              />
            </>
          ) : (
            <>
              <ThemePicker />
              <LanguagePicker />
            </>
          )}
        </section>
      </div>

      {logoutOpen && <LogoutDialog onClose={() => setLogoutOpen(false)} />}
    </div>
  )
}
