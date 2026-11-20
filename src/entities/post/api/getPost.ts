import { apiClient } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import type { CommentDto, FeedCategory, FeedTab, PostDto } from '../model/types'

export async function getPost(id: string): Promise<PostDto> {
  const { data } = await apiClient.get<PostDto>(`/posts/${encodeURIComponent(id)}`)
  return data
}

// ASSUMPTION: unverified against OpenAPI
export async function getPostComments(id: string): Promise<CommentDto[]> {
  const { data } = await apiClient.get<CommentDto[]>(`/posts/${encodeURIComponent(id)}/comments`)
  return data
}

export type GetPostsParams = {
  page?: number
  size?: number
  tab?: FeedTab
  filters?: readonly FeedCategory[]
}

// ASSUMPTION: verify against OpenAPI (backend docs unavailable): `tab` and a comma-separated `category` query params
type PostsQueryParams = { page: number; size: number; tab?: FeedTab; category?: string }

export async function getPosts({ page = 0, size = 10, tab, filters }: GetPostsParams = {}): Promise<PageResponse<PostDto>> {
  const params: PostsQueryParams = { page, size }
  if (tab) params.tab = tab
  if (filters && filters.length > 0) params.category = filters.join(',')
  const { data } = await apiClient.get<PageResponse<PostDto>>('/posts', { params })
  return data
}
