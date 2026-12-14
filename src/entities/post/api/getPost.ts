import { apiClient, getCityName } from '@/shared/api'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import type { RankScale } from '@/shared/lib/rankScale'
import { toPostDto } from '../lib/toPostDto'
import type { CommentDto, FeedCategory, FeedTab, PostDto, PostResponse } from '../model/types'

// What mapping a response needs besides the response itself
export type PostContext = { scale: RankScale; language: string }

const root = { baseURL: env.apiRootUrl }
const defaultContext: PostContext = { scale: [], language: 'ru' }

async function toDto(post: PostResponse, { scale, language }: PostContext): Promise<PostDto> {
  return toPostDto(post, scale, await getCityName(post.cityId, language))
}

export async function getPost(id: string, context: PostContext = defaultContext): Promise<PostDto> {
  const { data } = await apiClient.get<PostResponse>(`/post/${encodeURIComponent(id)}`, root)
  return toDto(data, context)
}

// NOT IN BACKEND YET: there is no comments endpoint
export async function getPostComments(id: string): Promise<CommentDto[]> {
  const { data } = await apiClient.get<CommentDto[]>(`/post/${encodeURIComponent(id)}/comments`, root)
  return data
}

// NOT IN BACKEND YET: GET /api/post has no author filter, so all pages are loaded and filtered here.
// Needs a `userId` parameter on the backend.
export async function getUserPosts(userId: string, context: PostContext = defaultContext): Promise<PostDto[]> {
  const posts: PostResponse[] = []
  for (let page = 0; ; page++) {
    const { data } = await apiClient.get<PageResponse<PostResponse>>('/post', {
      ...root,
      params: { page, size: 100, sort: 'createdAt,desc' },
    })
    posts.push(...data.content.filter((post) => post.user.id === userId))
    if (page + 1 >= data.totalPages) break
  }
  return Promise.all(posts.map((post) => toDto(post, context)))
}

export type GetPostsParams = {
  page?: number
  size?: number
  tab?: FeedTab
  filters?: readonly FeedCategory[]
}

// NOT IN BACKEND YET: GET /api/post only takes page and size; `tab` and `category` are sent for the day it filters
type PostsQueryParams = { page: number; size: number; sort: string; tab?: FeedTab; category?: string }

export async function getPosts(
  { page = 0, size = 10, tab, filters }: GetPostsParams = {},
  context: PostContext = defaultContext,
): Promise<PageResponse<PostDto>> {
  const params: PostsQueryParams = { page, size, sort: 'createdAt,desc' }
  if (tab) params.tab = tab
  if (filters && filters.length > 0) params.category = filters.join(',')
  const { data } = await apiClient.get<PageResponse<PostResponse>>('/post', { ...root, params })
  return { ...data, content: await Promise.all(data.content.map((post) => toDto(post, context))) }
}
