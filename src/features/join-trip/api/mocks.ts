import { http, HttpResponse } from 'msw'
import { tripFixtures } from '@/entities/companion-trip/mocks'
import { env } from '@/shared/config'

export const joinTripHandlers = [
  http.post(`${env.apiRootUrl}/companion/trips/:tripId/requests`, ({ params }) => {
    const trip = tripFixtures.find((item) => item.id === params.tripId)
    if (!trip) return HttpResponse.json({ message: 'Trip not found' }, { status: 404 })
    trip.requestedByMe = true
    return new HttpResponse(null, { status: 201 })
  }),
]
