import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { useCurrentUserId } from '@/entities/user'
import { parseSharedParams } from '@/features/share-content'
import { Tabs } from '@/shared/ui/Tabs'
import { ProfileAchievements } from '@/widgets/profile-achievements'
import { ProfileHeader } from '@/widgets/profile-header'
import { ProfilePublications, ProfilePublicationsList } from '@/widgets/profile-publications'
import { ProfileSidebar } from '@/widgets/profile-sidebar'

const TABS = ['publications', 'achievements'] as const
type Tab = (typeof TABS)[number]

// Serves /profile/:tab? (the signed-in user) and /users/:id/:tab? (anyone else)
export function ProfilePage() {
  const { t } = useTranslation('profilePage')
  const navigate = useNavigate()
  const { id, tab } = useParams()
  const me = useCurrentUserId()
  const { search } = useLocation()
  const [params, setParams] = useSearchParams()
  const active: Tab = TABS.find((value) => value === tab) ?? 'publications'
  // A tile of the publications grid, or a shared link (?post=<id> / ?route=<id>), opens the list of full cards
  const shared = parseSharedParams(params)
  const openedItem = active === 'publications' ? (params.get('item') ?? (shared && `${shared.kind}-${shared.id}`)) : null

  // Your own id in the URL leads to your profile
  if (id && id === me.data) return <Navigate to={`${tab ? `/profile/${tab}` : '/profile'}${search}`} replace />

  const base = id ? `/users/${encodeURIComponent(id)}` : '/profile'
  return (
    <main
      className={`mx-auto grid w-full max-w-app grid-cols-1 gap-3 px-0 py-3 lg:gap-6 lg:px-6 lg:py-6 ${
        id ? '' : 'lg:grid-cols-[280px_minmax(0,1fr)]'
      }`}
    >
      {!id && (
        <div className="sticky top-18 hidden self-start lg:block">
          <ProfileSidebar />
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-3">
        {openedItem ? (
          <ProfilePublicationsList focusKey={openedItem} onBack={() => setParams({})} userId={id} />
        ) : (
          <>
            <ProfileHeader userId={id} />
            <div className="rounded-none bg-card lg:rounded-lg px-2">
              <Tabs
                aria-label={t('profilePage.tabsLabel')}
                items={TABS.map((value) => ({ value, label: t(`profilePage.tabs.${value}`) }))}
                value={active}
                onChange={(value) => navigate(value === 'publications' ? base : `${base}/${value}`)}
              />
            </div>
            {active === 'publications' && <ProfilePublications userId={id} />}
            {active === 'achievements' && <ProfileAchievements userId={id} />}
          </>
        )}
      </div>
    </main>
  )
}
