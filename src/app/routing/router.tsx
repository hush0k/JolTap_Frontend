import { createBrowserRouter, type RouteObject } from 'react-router'
import { RootLayout } from '@/app/layouts/RootLayout.tsx'
import { AppLayout } from '@/app/layouts/AppLayout.tsx'
import { RouteFallback } from '@/app/layouts/RouteFallback.tsx'

// Pages live in src/pages/<name> (public API via index.ts) and are loaded lazily, one chunk per page.
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    hydrateFallbackElement: <RouteFallback />,
    children: [
      { path: 'login', lazy: async () => ({ Component: (await import('@/pages/login')).LoginPage }) },
      { path: 'register', lazy: async () => ({ Component: (await import('@/pages/register')).RegisterPage }) },
      {
        element: <AppLayout />,
        children: [
          { index: true, lazy: async () => ({ Component: (await import('@/pages/home')).HomePage }) },
          { path: 'routes', lazy: async () => ({ Component: (await import('@/pages/routes')).RoutesPage }) },
          { path: 'routes/new', lazy: async () => ({ Component: (await import('@/pages/new-route')).NewRoutePage }) },
          // Stub: companions reuse the friends page until a dedicated screen exists
          { path: 'companions', lazy: async () => ({ Component: (await import('@/pages/friends')).FriendsPage }) },
          { path: 'friends', lazy: async () => ({ Component: (await import('@/pages/friends')).FriendsPage }) },
          { path: 'rating', lazy: async () => ({ Component: (await import('@/pages/rating')).RatingPage }) },
          { path: 'search', lazy: async () => ({ Component: (await import('@/pages/search')).SearchPage }) },
          { path: 'profile', lazy: async () => ({ Component: (await import('@/pages/profile')).ProfilePage }) },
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
