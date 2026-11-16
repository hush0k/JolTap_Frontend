import { Outlet } from 'react-router'
import { Header } from '@/widgets/header'

// Layout for the signed-in app screens: header on top, page below
export function AppLayout() {
  return (
    <>
      <Header />
      <Outlet />
    </>
  )
}
