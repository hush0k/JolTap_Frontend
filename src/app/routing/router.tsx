import { createBrowserRouter } from 'react-router'
import { RootLayout } from '@/app/layouts/RootLayout.tsx'
import { LoginPage } from '@/pages/login'
import { RegisterPage } from '@/pages/register'
import { AppLayout } from '@/app/layouts/AppLayout.tsx'
import { HomePage } from '@/pages/home'
import { RoutesPage } from '@/pages/routes'
import { FriendsPage } from '@/pages/friends'
import { RatingPage } from '@/pages/rating'
import { NewRoutePage } from '@/pages/new-route'
import { SearchPage } from '@/pages/search'
import { ProfilePage } from '@/pages/profile'
import { UiShowcasePage } from '@/app/dev/UiShowcasePage.tsx'

// Страницы кладутся в src/pages/<name> (наружу — через index.ts) и регистрируются здесь как дочерние маршруты.
// Пример:
//   { index: true, element: <HomePage /> },
//   { path: 'login', element: <LoginPage /> },
//   { path: 'profile', lazy: () => import('@/pages/ProfilePage') }, // ленивая загрузка
//   { path: '*', element: <NotFoundPage /> },
export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
        { path: 'login', element: <LoginPage /> },
        { path: 'register', element: <RegisterPage /> },
        {
            element: <AppLayout />,
            children: [
                { index: true, element: <HomePage /> },
                { path: 'routes', element: <RoutesPage /> },
                { path: 'routes/new', element: <NewRoutePage /> },
                { path: 'friends', element: <FriendsPage /> },
                { path: 'rating', element: <RatingPage /> },
                { path: 'search', element: <SearchPage /> },
                { path: 'profile', element: <ProfilePage /> },
            ],
        },
        // TEMPORARY — delete after review
        ...(import.meta.env.DEV ? [{ path: 'dev/ui', element: <UiShowcasePage /> }] : []),
    ],
  },
])
