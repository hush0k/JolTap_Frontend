import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { usePost } from '@/entities/post'
import { postFixtures } from '@/entities/post/mocks'
import { env } from '@/shared/config'
import { server } from '@/shared/api/mocks/server'
import { renderWithI18n } from '@/shared/lib/testing'
import { savePostLocales } from '../locales'
import { savePostHandlers } from '../api/mocks'
import { SaveButton } from './SaveButton'

const POST_ID = 'p-none'

function Harness() {
  const { data } = usePost(POST_ID)
  if (!data) return null
  return <SaveButton postId={data.id} saved={data.savedByMe} />
}

const setup = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
  queryClient.setQueryData(['post', 'detail', POST_ID], postFixtures.find((p) => p.id === POST_ID))
  renderWithI18n(
    <QueryClientProvider client={queryClient}>
      <Harness />
    </QueryClientProvider>,
    { savePost: savePostLocales.en },
  )
}

describe('SaveButton', () => {
  it('toggles the state immediately on click', async () => {
    server.use(...savePostHandlers)
    setup()
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('button', { name: 'Remove from saved' })).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Remove from saved' }))
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('rolls back when the request fails', async () => {
    server.use(
      http.post(`${env.apiUrl}/posts/:id/save`, async () => {
        await delay(100)
        return HttpResponse.json({ message: 'fail' }, { status: 500 })
      }),
    )
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('button', { name: 'Remove from saved' })).toBeInTheDocument()

    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false'))
  })
})
