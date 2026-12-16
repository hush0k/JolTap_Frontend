import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

// PUT /api/post/{id}/like likes, DELETE removes the like; both are idempotent
export async function setPostLike(postId: string, like: boolean): Promise<void> {
  const url = `/post/${encodeURIComponent(postId)}/like`
  const root = { baseURL: env.apiRootUrl }
  if (like) await apiClient.put(url, undefined, root)
  else await apiClient.delete(url, root)
}
