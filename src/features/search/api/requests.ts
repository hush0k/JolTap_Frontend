import { apiClient, getCurrentUserId } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import type { UserResponse } from '@/entities/user'

const root = { baseURL: env.apiRootUrl }
// NOT IN BACKEND YET: search. /users and /routes only take paging, so one page is loaded and filtered on the client.
const params = { size: 100 }

export const getSearchUsers = async () =>
  (await apiClient.get<PageResponse<UserResponse>>('/users', { ...root, params })).data.content

export type RouteHit = { id: string; name: string; distanceKilometers: number | null; startedAt: string | null; endedAt: string | null }

export const getSearchRoutes = async () =>
  (await apiClient.get<PageResponse<RouteHit>>('/routes', { ...root, params })).data.content

export const getSearchMe = () => getCurrentUserId()
