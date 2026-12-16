import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

const root = { baseURL: env.apiRootUrl }
const url = (postId: string) => `/post/${encodeURIComponent(postId)}`

// PATCH /api/post/{id}: only the fields that are sent change; the text is the only one edited here
export async function updatePostText(postId: string, content: string): Promise<void> {
  await apiClient.patch(url(postId), { content }, root)
}

export async function deletePost(postId: string): Promise<void> {
  await apiClient.delete(url(postId), root)
}
