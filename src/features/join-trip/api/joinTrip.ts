import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

// JoinRequestCreateDto: the contact is how the author reaches the requester (WhatsApp, Telegram, phone...)
export type JoinTripInput = { contact: string; message?: string }

export async function joinTrip(tripId: string, input: JoinTripInput): Promise<void> {
  await apiClient.post(`/companion/trips/${encodeURIComponent(tripId)}/requests`, input, {
    baseURL: env.apiRootUrl,
  })
}
