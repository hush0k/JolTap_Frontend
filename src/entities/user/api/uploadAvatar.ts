import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

// PUT /api/users/me/avatar (multipart, part "file"); the backend compresses the image.
// Resolves with the URL of the full-size avatar.
export async function uploadAvatar(file: File): Promise<string | null> {
  const body = new FormData()
  body.append('file', file)
  const { data } = await apiClient.put<{ avatar: string | null }>('/users/me/avatar', body, {
    baseURL: env.apiRootUrl,
    // Let the browser set the multipart boundary
    headers: { 'Content-Type': undefined },
    timeout: 120_000,
  })
  return data.avatar
}
