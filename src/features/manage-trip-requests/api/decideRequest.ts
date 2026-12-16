import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

export type Decision = 'accept' | 'reject'

export async function decideRequest(requestId: string, decision: Decision): Promise<void> {
  await apiClient.post(`/companion/requests/${encodeURIComponent(requestId)}/${decision}`, null, {
    baseURL: env.apiRootUrl,
  })
}
