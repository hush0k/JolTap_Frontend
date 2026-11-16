import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import type { PostDto } from '../model/types'

export async function getPost(id: string): Promise<PostDto> {
  const { data } = await apiClient.get<PostDto>(`/posts/${encodeURIComponent(id)}`)
  return data
}

export async function getPosts(page = 0, size = 10): Promise<PageResponse<PostDto>> {
  const { data } = await apiClient.get<PageResponse<PostDto>>('/posts', { params: { page, size } })
  return data
}
