import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { RootLayout } from '@/app/layouts/RootLayout.tsx'
import { AppLayout } from '@/app/layouts/AppLayout.tsx'
import { GuestRoute } from '@/app/routing/GuestRoute.tsx'
import { PrivateRoute } from '@/app/routing/PrivateRoute.tsx'
import { RouteFallback } from '@/app/layouts/RouteFallback.tsx'

// Pages live in src/pages/<name> (public API via index.ts) and are loaded lazily, one chunk per page.
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    hydrateFallbackElement: <RouteFallback />,
    children: [
      // The Google sign-in popup lands here; it hands the token to the opener and closes itself
      { path: 'auth/google/callback', lazy: async () => ({ Component: (await import('@/pages/google-callback')).GoogleCallbackPage }) },
      {
        // Signed-in visitors are sent to the home page
        element: <GuestRoute />,
        children: [
          { path: 'login', lazy: async () => ({ Component: (await import('@/pages/login')).LoginPage }) },
          { path: 'register', lazy: async () => ({ Component: (await import('@/pages/register')).RegisterPage }) },
        ],
      },
      {
        // Everything except login and register needs a session
        element: <PrivateRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, lazy: async () => ({ Component: (await import('@/pages/home')).HomePage }) },
              { path: 'routes', lazy: async () => ({ Component: (await import('@/pages/routes')).RoutesPage }) },
              { path: 'create', lazy: async () => ({ Component: (await import('@/pages/create')).CreatePage }) },
              // Old creation links keep working and open the matching form
              { path: 'routes/new', element: <Navigate to="/create?type=route" replace /> },
              { path: 'posts/new', element: <Navigate to="/create?type=post" replace /> },
              { path: 'companions', lazy: async () => ({ Component: (await import('@/pages/companions')).CompanionsPage }) },
              { path: 'friends', lazy: async () => ({ Component: (await import('@/pages/friends')).FriendsPage }) },
              { path: 'rating', lazy: async () => ({ Component: (await import('@/pages/rating')).RatingPage }) },
              { path: 'settings/:section?', lazy: async () => ({ Component: (await import('@/pages/settings')).SettingsPage }) },
              { path: 'notifications', lazy: async () => ({ Component: (await import('@/pages/notifications')).NotificationsPage }) },
              { path: 'ranks', lazy: async () => ({ Component: (await import('@/pages/ranks')).RanksPage }) },
              { path: 'search', lazy: async () => ({ Component: (await import('@/pages/search')).SearchPage }) },
              { path: 'profile/:tab?', lazy: async () => ({ Component: (await import('@/pages/profile')).ProfilePage }) },
              { path: 'users/:id/:tab?', lazy: async () => ({ Component: (await import('@/pages/profile')).ProfilePage }) },
            ],
          },
        ],
      },
      // TEMPORARY — delete after review
      ...(import.meta.env.DEV
        ? [{ path: 'dev/ui', lazy: async () => ({ Component: (await import('@/app/dev/UiShowcasePage.tsx')).UiShowcasePage }) }]
        : []),
    ],
  },
]

export const router = createBrowserRouter(routes)
