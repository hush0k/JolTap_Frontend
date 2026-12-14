import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Tabs } from '@/shared/ui/Tabs'
import { ProfileAchievements } from '@/widgets/profile-achievements'
import { ProfileHeader } from '@/widgets/profile-header'
import { ProfileOverview } from '@/widgets/profile-overview'
import { ProfilePublications, ProfilePublicationsList } from '@/widgets/profile-publications'
import { ProfileSidebar } from '@/widgets/profile-sidebar'

const TABS = ['overview', 'achievements', 'publications'] as const
type Tab = (typeof TABS)[number]

export function ProfilePage() {
  const { t } = useTranslation('profilePage')
  const navigate = useNavigate()
  const { tab } = useParams()
  const [params, setParams] = useSearchParams()
  const active: Tab = TABS.find((id) => id === tab) ?? 'overview'
  // A tile of the publications grid opens the list of full cards
  const openedItem = active === 'publications' ? params.get('item') : null

  return (
    <main className="mx-auto grid w-full max-w-app grid-cols-1 gap-3 px-3 py-3 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-6 lg:px-6 lg:py-6">
      <div className="sticky top-18 hidden self-start lg:block">
        <ProfileSidebar />
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        {openedItem ? (
          <ProfilePublicationsList focusKey={openedItem} onBack={() => setParams({})} />
        ) : (
          <>
            <ProfileHeader />
            <div className="rounded-lg bg-card px-2">
              <Tabs
                aria-label={t('profilePage.tabsLabel')}
                items={TABS.map((id) => ({ value: id, label: t(`profilePage.tabs.${id}`) }))}
                value={active}
                onChange={(id) => navigate(id === 'overview' ? '/profile' : `/profile/${id}`)}
              />
            </div>
            {active === 'overview' && <ProfileOverview />}
            {active === 'achievements' && <ProfileAchievements />}
            {active === 'publications' && <ProfilePublications />}
          </>
        )}
      </div>
    </main>
  )
}
