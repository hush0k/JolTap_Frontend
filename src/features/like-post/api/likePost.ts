import { apiClient } from '@/shared/api'

// ASSUMPTION: endpoints are not verified against OpenAPI (backend docs unavailable):
// POST /posts/{id}/like to like, DELETE /posts/{id}/like to remove the like
export async function setPostLike(postId: string, like: boolean): Promise<void> {
  const url = `/posts/${encodeURIComponent(postId)}/like`
  if (like) await apiClient.post(url)
  else await apiClient.delete(url)
}
