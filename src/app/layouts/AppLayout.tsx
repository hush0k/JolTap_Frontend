import { Outlet, useLocation } from 'react-router'
import { BottomTabBar } from '@/widgets/bottom-tab-bar'
import { Header } from '@/widgets/header'
import { MobileTopBar } from '@/widgets/mobile-top-bar'

// Layout for the signed-in app screens: header on top (desktop), tab bar at the bottom (mobile)
export function AppLayout() {
  // The search screen has its own field at the top instead of the logo bar
  const hideTopBar = useLocation().pathname === '/search'
  return (
    <>
      <Header />
      {!hideTopBar && <MobileTopBar />}
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <Outlet />
      </div>
      <BottomTabBar />
    </>
  )
}
