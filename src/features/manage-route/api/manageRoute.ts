import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

const root = { baseURL: env.apiRootUrl }
const url = (routeId: string) => `/routes/${encodeURIComponent(routeId)}`

// PATCH /api/routes/{id}: only the fields that are sent change; the story is the only one edited here
export async function updateRouteStory(routeId: string, description: string): Promise<void> {
  await apiClient.patch(url(routeId), { description }, root)
}

export async function deleteRoute(routeId: string): Promise<void> {
  await apiClient.delete(url(routeId), root)
}
