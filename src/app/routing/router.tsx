import { createBrowserRouter } from 'react-router'
import { RootLayout } from '@/app/layouts/RootLayout.tsx'
import { LoginPage } from '@/pages/login'
import { RegisterPage } from '@/pages/register'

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
    ],
  },
])
