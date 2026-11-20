import { Outlet } from 'react-router'
import { BottomTabBar } from '@/widgets/bottom-tab-bar'
import { Header } from '@/widgets/header'
import { MobileTopBar } from '@/widgets/mobile-top-bar'

// Layout for the signed-in app screens: header on top (desktop), tab bar at the bottom (mobile)
export function AppLayout() {
  return (
    <>
      <Header />
      <MobileTopBar />
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <Outlet />
      </div>
      <BottomTabBar />
    </>
  )
}
