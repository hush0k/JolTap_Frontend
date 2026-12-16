import type { InfiniteData, QueryClient } from '@tanstack/react-query'
import type { PageResponse } from '@/shared/api'
import { postKeys } from '../api/usePost'
import type { PostDto } from '../model/types'

type FeedData = InfiniteData<PageResponse<PostDto>, number>

// Applies `patch` to the post with `postId` in every cached feed page and post detail
export function patchPostCache(queryClient: QueryClient, postId: string, patch: (post: PostDto) => PostDto): void {
  const patchOne = (post: PostDto) => (post.id === postId ? patch(post) : post)
  queryClient.setQueriesData<FeedData>({ queryKey: postKeys.feeds() }, (data) =>
    data && { ...data, pages: data.pages.map((page) => ({ ...page, content: page.content.map(patchOne) })) },
  )
  queryClient.setQueriesData<PostDto>({ queryKey: postKeys.details() }, (data) => data && patchOne(data))
}

// Returns the first cached copy of the post with `postId` (feed page or detail), if any
export function findPostInCache(queryClient: QueryClient, postId: string): PostDto | undefined {
  for (const [, data] of queryClient.getQueriesData<FeedData>({ queryKey: postKeys.feeds() })) {
    for (const page of data?.pages ?? []) {
      const found = page.content.find((post) => post.id === postId)
      if (found) return found
    }
  }
  for (const [, data] of queryClient.getQueriesData<PostDto>({ queryKey: postKeys.details() })) {
    if (data?.id === postId) return data
  }
  return undefined
}

// Drops the post from every cached feed page, user list and post detail
export function removePostFromCache(queryClient: QueryClient, postId: string): void {
  queryClient.setQueriesData<FeedData>({ queryKey: postKeys.feeds() }, (data) =>
    data && { ...data, pages: data.pages.map((page) => ({ ...page, content: page.content.filter((post) => post.id !== postId) })) },
  )
  queryClient.setQueriesData<PostDto[]>({ queryKey: [...postKeys.all, 'user'] }, (data) => data?.filter((post) => post.id !== postId))
  queryClient.removeQueries({ queryKey: postKeys.detail(postId) })
}
