import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import { toJoinRequestDto } from '../lib/toTripDto'
import type { JoinRequestDto, JoinRequestResponse } from '../model/types'

async function load(path: string, page: number): Promise<PageResponse<JoinRequestDto>> {
  const { data } = await apiClient.get<PageResponse<JoinRequestResponse>>(path, {
    baseURL: env.apiRootUrl,
    params: { page, size: 10 },
  })
  return { ...data, content: data.content.map(toJoinRequestDto) }
}

// Requests the current user has sent
export const getMyRequests = (page = 0) => load('/companion/requests/my', page)

// Requests to one trip of the current user
export const getTripRequests = (tripId: string, page = 0) =>
  load(`/companion/trips/${encodeURIComponent(tripId)}/requests`, page)

// New requests to the current user's trips that were not opened yet
export async function getUnseenRequests(): Promise<JoinRequestDto[]> {
  const { data } = await apiClient.get<JoinRequestResponse[]>('/companion/requests/unseen', { baseURL: env.apiRootUrl })
  return data.map(toJoinRequestDto)
}
