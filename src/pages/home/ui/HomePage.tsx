import { useTranslation } from 'react-i18next'
import { useUnseenRequests } from '@/entities/companion-trip'
import { ComposePost } from '@/features/compose-post'
import { Feed } from '@/widgets/feed'
import { HomeSidebarLeft } from '@/widgets/home-sidebar-left'
import { HomeSidebarRight } from '@/widgets/home-sidebar-right'
import { UploadBar } from '@/widgets/upload-status'

export function HomePage() {
  const { t } = useTranslation('homePage')
  const newRequests = useUnseenRequests().data?.length ?? 0
  return (
    <main className="mx-auto grid w-full max-w-app grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_300px]">
      <h1 className="sr-only">{t('homePage.title')}</h1>
      <div className="sticky top-18 hidden self-start lg:block">
        <HomeSidebarLeft badges={{ mates: newRequests }} />
      </div>
      <div className="flex min-w-0 flex-col gap-3 lg:py-6">
        <ComposePost />
        <Feed notice={<UploadBar />} />
      </div>
      <div className="sticky top-18 hidden max-h-[calc(100vh-4.5rem)] self-start overflow-y-auto overscroll-contain lg:block">
        <HomeSidebarRight />
      </div>
    </main>
  )
}
