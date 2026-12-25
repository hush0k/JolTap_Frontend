import { Outlet, useLocation } from 'react-router'
import { BottomTabBar } from '@/widgets/bottom-tab-bar'
import { Header } from '@/widgets/header'
import { MobileTopBar } from '@/widgets/mobile-top-bar'
import { UploadToasts } from '@/widgets/upload-status'
import { useOnline } from '@/shared/lib'
import { OfflineRoutes } from '@/widgets/offline-routes'

// Layout for the signed-in app screens: header on top (desktop), tab bar at the bottom (mobile)
export function AppLayout() {
  // Search and ranks have their own top row instead of the logo bar
  const { pathname } = useLocation()
  const online = useOnline()
  const hideTopBar = pathname === '/search' || pathname === '/ranks'
  return (
    <>
      <Header />
      {!hideTopBar && <MobileTopBar />}
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        {!online && <OfflineRoutes />}
        {/* Stays mounted while offline so the open page and its drafts survive */}
        <div hidden={!online}>
          <Outlet />
        </div>
      </div>
      <BottomTabBar />
      <UploadToasts />
    </>
  )
}
