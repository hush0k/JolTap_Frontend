import { apiClient, getCurrentUserId } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import type { UserResponse } from '@/entities/user'

const root = { baseURL: env.apiRootUrl }

const getUsers = async (params: Record<string, unknown>) =>
  (await apiClient.get<PageResponse<UserResponse>>('/users', { ...root, params })).data.content

// Users with the most points
export const getTopTravelers = () => getUsers({ size: 3, sort: 'exp,desc' })

// NOT IN BACKEND YET: recommendations; for now other users, without the current one
export async function getMateCandidates(): Promise<UserResponse[]> {
  const [users, me] = await Promise.all([getUsers({ size: 6 }), getCurrentUserId()])
  return users.filter((user) => user.id !== me)
}

// NOT IN BACKEND YET: popularity; for now the newest routes (only id and name are needed)
export async function getPopularRoutes(): Promise<{ id: string; name: string }[]> {
  const { data } = await apiClient.get<PageResponse<{ id: string; name: string }>>('/routes', {
    ...root,
    params: { size: 3, sort: 'createdAt,desc' },
  })
  return data.content
}
