import { http, HttpResponse } from 'msw'
import { tripFixtures } from '@/entities/companion-trip/mocks'
import { env } from '@/shared/config'
import type { TripInput } from '../lib/buildTripInput'

export const createTripHandlers = [
  http.post(`${env.apiRootUrl}/companion/trips`, async ({ request }) => {
    const input = (await request.json()) as TripInput
    const start = new Date(`${input.startDate}T00:00:00Z`)
    const end = new Date(start.getTime() + (input.durationDays - 1) * 86_400_000)
    tripFixtures.unshift({
      id: `trip-${Date.now()}`,
      user: { id: 'u-me', firstName: 'Акнур', lastName: 'Толымбек', nickname: 'aknur.travels', avatar: null, rankId: null },
      originLat: input.originLat,
      originLng: input.originLng,
      originName: input.originName ?? null,
      destination: input.destination,
      startDate: input.startDate,
      endDate: end.toISOString().slice(0, 10),
      durationDays: input.durationDays,
      description: input.description ?? null,
      status: 'OPEN',
      requestedByMe: false,
      distanceKm: null,
      createdAt: new Date().toISOString(),
    })
    return new HttpResponse(null, { status: 201 })
  }),
]
