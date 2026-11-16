import { apiClient } from '@/shared/api'

// ASSUMPTION: endpoints are not verified against OpenAPI (backend docs unavailable):
// POST /posts/{id}/save to save, DELETE /posts/{id}/save to remove the post from saved
export async function setPostSave(postId: string, save: boolean): Promise<void> {
  const url = `/posts/${encodeURIComponent(postId)}/save`
  if (save) await apiClient.post(url)
  else await apiClient.delete(url)
}
