import { http, HttpResponse } from 'msw'
import { requestFixtures, tripFixtures } from '@/entities/companion-trip/mocks'
import { env } from '@/shared/config'

export const joinTripHandlers = [
  http.post(`${env.apiRootUrl}/companion/trips/:tripId/requests`, async ({ params, request }) => {
    const trip = tripFixtures.find((item) => item.id === params.tripId)
    if (!trip) return HttpResponse.json({ message: 'Trip not found' }, { status: 404 })
    trip.requestedByMe = true
    trip.myRequestStatus = 'PENDING'
    const body = (await request.json()) as { contact: string; message?: string }
    requestFixtures.push({
      id: `req-${Date.now()}`, tripId: trip.id, tripDestination: trip.destination, tripStartDate: trip.startDate, tripEndDate: trip.endDate,
      requester: { id: 'u-me', firstName: 'Акнур', lastName: 'Толымбек', nickname: 'aknur.travels', avatar: null, rankId: null },
      contact: body.contact, message: body.message ?? null, seen: false, status: 'PENDING',
      createdAt: new Date().toISOString(), decidedAt: null,
    })
    return new HttpResponse(null, { status: 201 })
  }),
]
