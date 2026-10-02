import { Outlet, ScrollRestoration } from 'react-router'

// Общая обёртка для всех страниц: шапка, футер, провайдеры и т.п. добавляются сюда.
export function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}
