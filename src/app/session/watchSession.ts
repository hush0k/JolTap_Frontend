import type { QueryClient } from '@tanstack/react-query'
import type { createBrowserRouter } from 'react-router'
import { onSessionExpired } from '@/shared/api'

const OPEN_PATHS = ['/login', '/register']

// When the session ends (refresh token missing or rejected), forget the cached data of the
// old user and send the visitor to /login; they come back to the page they were on after signing in.
export function watchSession(router: ReturnType<typeof createBrowserRouter>, queryClient: QueryClient): void {
  onSessionExpired(() => {
    const { pathname, search, hash } = router.state.location
    if (OPEN_PATHS.includes(pathname)) return
    queryClient.clear()
    void router.navigate('/login', { replace: true, state: { from: `${pathname}${search}${hash}` } })
  })
}
