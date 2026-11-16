import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { enableMocking } from '@/app/mocks'
import { QueryProvider } from '@/app/query/QueryProvider.tsx'
import { router } from '@/app/routing/router.tsx'
import '@/app/i18n'
import '@/app/styles/index.css'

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
