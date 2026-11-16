import type { QueryClient } from '@tanstack/react-query'
import { postKeys } from '../api/usePost'
import type { PostDto } from '../model/types'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

// Applies `patch` to the post with `postId` in every cached feed page and post detail
export function patchPostCache(queryClient: QueryClient, postId: string, patch: (post: PostDto) => PostDto): void {
  const patchOne = (post: PostDto) => (post.id === postId ? patch(post) : post)
  queryClient.setQueriesData({ queryKey: postKeys.all }, (data: unknown) => {
    if (!isRecord(data)) return data
    if (Array.isArray(data.pages)) {
      return {
        ...data,
        pages: data.pages.map((page: unknown) =>
          isRecord(page) && Array.isArray(page.content) ? { ...page, content: (page.content as PostDto[]).map(patchOne) } : page,
        ),
      }
    }
    return data.id === postId ? patch(data as PostDto) : data
  })
}

// Returns the first cached copy of the post with `postId` (feed page or detail), if any
export function findPostInCache(queryClient: QueryClient, postId: string): PostDto | undefined {
  for (const [, data] of queryClient.getQueriesData({ queryKey: postKeys.all })) {
    if (!isRecord(data)) continue
    if (Array.isArray(data.pages)) {
      for (const page of data.pages) {
        if (!isRecord(page) || !Array.isArray(page.content)) continue
        const found = (page.content as PostDto[]).find((post) => post.id === postId)
        if (found) return found
      }
    } else if (data.id === postId) {
      return data as PostDto
    }
  }
  return undefined
}
