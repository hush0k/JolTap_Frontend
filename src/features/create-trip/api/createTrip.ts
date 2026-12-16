import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'
import type { TripInput } from '../lib/buildTripInput'

export async function createTrip(input: TripInput): Promise<void> {
  await apiClient.post('/companion/trips', input, { baseURL: env.apiRootUrl })
}
