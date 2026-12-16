import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

// PUT /api/post/{id}/save saves the post, DELETE removes it from saved; both are idempotent
export async function setPostSave(postId: string, save: boolean): Promise<void> {
  const url = `/post/${encodeURIComponent(postId)}/save`
  const root = { baseURL: env.apiRootUrl }
  if (save) await apiClient.put(url, undefined, root)
  else await apiClient.delete(url, root)
}
