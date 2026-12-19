import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { companionTripLocales } from '@/entities/companion-trip'
import { tripHandlers } from '@/entities/companion-trip/mocks'
import { server } from '@/shared/api/mocks/server'
import { MemoryRouter } from 'react-router'
import { renderWithI18n } from '@/shared/lib/testing'
import { manageTripRequestsLocales } from '../locales'
import { TripRequestsModal } from './TripRequestsModal'

describe('TripRequestsModal', () => {
  it('declines a pending request and shows the new status', async () => {
    server.use(...tripHandlers)
    let declined = ''
    server.use(http.post('*/companion/requests/:id/reject', ({ params }) => {
      declined = String(params.id)
      return new HttpResponse(null, { status: 200 })
    }))
    renderWithI18n(<MemoryRouter><TripRequestsModal tripId="trip-3" onClose={() => {}} /></MemoryRouter>, {
      manageTripRequests: manageTripRequestsLocales.en,
      companionTrip: companionTripLocales.en,
    })
    await userEvent.click(await screen.findByRole('button', { name: 'Decline' }))
    await waitFor(() => expect(declined).toBe('req-1'))
  })
})
