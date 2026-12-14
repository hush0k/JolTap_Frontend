import { Navigate, Outlet, useLocation } from 'react-router'
import { tokenStorage } from '@/shared/api'

// Pages for signed-in users only: without a session the visitor goes to /login
// and is brought back to the page they asked for after signing in.
export function PrivateRoute() {
  const location = useLocation()
  if (!tokenStorage.hasSession()) {
    const from = `${location.pathname}${location.search}${location.hash}`
    return <Navigate to="/login" replace state={{ from }} />
  }
  return <Outlet />
}
