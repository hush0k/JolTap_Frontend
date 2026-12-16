import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { server } from '@/shared/api/mocks/server'
import { env } from '@/shared/config'
import { renderWithI18n } from '@/shared/lib/testing'
import { joinTripLocales } from '../locales'
import { JoinTripModal } from './JoinTripModal'

const render = (onSent = vi.fn()) =>
  renderWithI18n(<JoinTripModal tripId="t1" open onClose={vi.fn()} onSent={onSent} />, { joinTrip: joinTripLocales.en })

describe('JoinTripModal', () => {
  it('requires a contact before sending', async () => {
    const received = vi.fn()
    server.use(http.post(`${env.apiRootUrl}/companion/trips/t1/requests`, () => { received(); return new HttpResponse(null, { status: 201 }) }))
    render()
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }))
    expect(screen.getByText('Tell us how to reach you')).toBeInTheDocument()
    expect(received).not.toHaveBeenCalled()
  })

  it('sends the contact string and reports success', async () => {
    let body: unknown
    server.use(http.post(`${env.apiRootUrl}/companion/trips/t1/requests`, async ({ request }) => {
      body = await request.json()
      return new HttpResponse(null, { status: 201 })
    }))
    const onSent = vi.fn()
    render(onSent)
    await userEvent.type(screen.getByLabelText('How to reach you'), '@aknur')
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }))
    await waitFor(() => expect(onSent).toHaveBeenCalled())
    expect(body).toEqual({ contact: '@aknur' })
  })
})
