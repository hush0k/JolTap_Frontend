import { Navigate, Outlet } from 'react-router'
import { tokenStorage } from '@/shared/api'

// Login and register for visitors only: someone who is already signed in goes to the home page.
export function GuestRoute() {
  if (tokenStorage.hasSession()) return <Navigate to="/" replace />
  return <Outlet />
}
