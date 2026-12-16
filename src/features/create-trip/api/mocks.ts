import { http, HttpResponse } from 'msw'
import { tripDefaults, tripFixtures } from '@/entities/companion-trip/mocks'
import { env } from '@/shared/config'
import type { TripInput } from '../lib/buildTripInput'

export const createTripHandlers = [
  http.post(`${env.apiRootUrl}/companion/trips`, async ({ request }) => {
    const input = (await request.json()) as TripInput
    const days = (Date.parse(input.endDate) - Date.parse(input.startDate)) / 86_400_000 + 1
    tripFixtures.unshift({
      ...tripDefaults,
      id: `trip-${Date.now()}`,
      user: { id: 'u-me', firstName: 'Акнур', lastName: 'Толымбек', nickname: 'aknur.travels', avatar: null, rankId: null },
      ...input,
      originName: input.originName ?? null,
      description: input.description ?? null,
      budgetPerPerson: input.budgetPerPerson ?? null,
      countryId: input.countryId ?? null,
      transportType: input.transportTypes[0],
      durationDays: days,
      createdAt: new Date().toISOString(),
    })
    return new HttpResponse(null, { status: 201 })
  }),
]
