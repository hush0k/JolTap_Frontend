import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

const root = { baseURL: env.apiRootUrl }
const url = (userId: string) => `/users/${encodeURIComponent(userId)}`

export type AccountPatch = { nickname: string; firstName?: string; lastName?: string }

// PATCH /api/users/{id}: only the fields that are sent change
export async function updateAccount(userId: string, patch: AccountPatch): Promise<void> {
  await apiClient.patch(url(userId), patch, root)
}

// DELETE /api/users/{id}
export async function deleteAccount(userId: string): Promise<void> {
  await apiClient.delete(url(userId), root)
}
