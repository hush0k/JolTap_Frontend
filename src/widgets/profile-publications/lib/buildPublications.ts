import type { PostDto } from '@/entities/post'
import type { RouteSummaryDto } from '@/entities/route'

export type Publication =
  | { type: 'post'; key: string; createdAt: string; post: PostDto }
  | { type: 'route'; key: string; createdAt: string; route: RouteSummaryDto }

// Posts and routes of one user in one list, newest first
export function buildPublications(posts: PostDto[], routes: RouteSummaryDto[]): Publication[] {
  return [
    ...posts.map((post): Publication => ({ type: 'post', key: `post-${post.id}`, createdAt: post.createdAt, post })),
    ...routes.map((route): Publication => ({ type: 'route', key: `route-${route.id}`, createdAt: route.createdAt, route })),
  ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}
