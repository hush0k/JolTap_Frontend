import { createBrowserRouter } from 'react-router'
import { RootLayout } from './RootLayout'

// Страницы кладутся в src/pages и регистрируются здесь как дочерние маршруты.
// Пример:
//   { index: true, element: <HomePage /> },
//   { path: 'login', element: <LoginPage /> },
//   { path: 'profile', lazy: () => import('@/pages/ProfilePage') }, // ленивая загрузка
//   { path: '*', element: <NotFoundPage /> },
export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [],
  },
])
