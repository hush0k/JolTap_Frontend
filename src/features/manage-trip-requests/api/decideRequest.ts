import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

export type Decision = 'accept' | 'reject'

export async function decideRequest(requestId: string, decision: Decision): Promise<void> {
  await apiClient.post(`/companion/requests/${encodeURIComponent(requestId)}/${decision}`, null, {
    baseURL: env.apiRootUrl,
  })
}

export async function markSeen(ids: string[]): Promise<void> {
  await apiClient.post('/companion/requests/seen', ids, { baseURL: env.apiRootUrl })
}

export async function closeTrip(tripId: string): Promise<void> {
  await apiClient.post(`/companion/trips/${encodeURIComponent(tripId)}/close`, null, { baseURL: env.apiRootUrl })
}
