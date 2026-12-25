import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { applyTheme } from '@/shared/lib'
import { enableMocking } from '@/app/mocks'
import { QueryProvider } from '@/app/query/QueryProvider.tsx'
import { queryClient } from '@/app/query/queryClient.ts'
import { router } from '@/app/routing/router.tsx'
import { watchSession } from '@/app/session/watchSession.ts'
import '@/app/i18n'
import '@/app/styles/index.css'

// Set data-theme before the first paint to avoid a flash of the wrong theme
applyTheme()
watchSession(router, queryClient)

function render() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryProvider>
        <RouterProvider router={router} />
      </QueryProvider>
    </StrictMode>,
  )
}

// Render the app even if the mock worker fails to start.
enableMocking().catch(console.error).finally(render)

// Lets the app open without a network. Not with mocks: MSW's worker takes the same scope.
if (import.meta.env.PROD && import.meta.env.VITE_USE_MOCKS !== 'true' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(console.error)
}
