import { http, HttpResponse } from 'msw'
import { tripFixtures } from '@/entities/companion-trip/mocks'
import { env } from '@/shared/config'
import type { TripInput } from '../lib/buildTripInput'

export const createTripHandlers = [
  http.post(`${env.apiRootUrl}/companion/trips`, async ({ request }) => {
    const input = (await request.json()) as TripInput
    const days = (Date.parse(input.endDate) - Date.parse(input.startDate)) / 86_400_000 + 1
    tripFixtures.unshift({
      id: `trip-${Date.now()}`,
      user: { id: 'u-me', firstName: 'Акнур', lastName: 'Толымбек', nickname: 'aknur.travels', avatar: null, rankId: null },
      originLat: input.originLat,
      originLng: input.originLng,
      originName: input.originName ?? null,
      destination: input.destination,
      startDate: input.startDate,
      endDate: input.endDate,
      durationDays: days,
      peopleCount: input.peopleCount,
      acceptedCount: 0,
      transportType: input.transportType,
      myRequestStatus: null,
      description: input.description ?? null,
      status: 'OPEN',
      requestedByMe: false,
      distanceKm: null,
      createdAt: new Date().toISOString(),
    })
    return new HttpResponse(null, { status: 201 })
  }),
]
