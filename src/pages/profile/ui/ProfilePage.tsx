import { ProfileHeader } from '@/widgets/profile-header'
import { ProfileSidebar } from '@/widgets/profile-sidebar'

export function ProfilePage() {
  return (
    <main className="mx-auto grid w-full max-w-app grid-cols-1 gap-3 px-3 py-3 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-6 lg:px-6 lg:py-6">
      <div className="sticky top-18 hidden self-start lg:block">
        <ProfileSidebar />
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <ProfileHeader />
      </div>
    </main>
  )
}
