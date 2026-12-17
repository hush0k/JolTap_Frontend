import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'
import type { TripInput } from '../lib/buildTripInput'

// Returns the id of the created trip (empty if the server sent none)
export async function createTrip(input: TripInput): Promise<string> {
  const { data } = await apiClient.post<{ id?: string } | null>('/companion/trips', input, { baseURL: env.apiRootUrl })
  return data?.id ?? ''
}
