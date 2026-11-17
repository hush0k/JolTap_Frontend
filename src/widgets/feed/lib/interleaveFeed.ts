import type { PostDto } from '@/entities/post'
import type { RouteSummaryDto } from '@/entities/route'
import type { FeedItem } from '../model/types'

type Options = {
  // Fresh rng per call: the same seed always yields the same gaps, so the list prefix stays stable on loadMore
  rng: () => number
  minGap?: number
  maxGap?: number
  // True when no more routes will arrive (last page loaded or request failed)
  routesComplete: boolean
}

const uniqueById = <T extends { id: string }>(items: readonly T[]): T[] => {
  const seen = new Set<string>()
  return items.filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)))
}

export type InterleaveResult = {
  items: FeedItem[]
  // True when the list was cut at a route slot that has no route yet and routes may still load
  needsMoreRoutes: boolean
}

// Places a route after every 2-4 posts. If a route slot has no route yet and routes may still load, the list is cut there.
export function interleaveFeed(
  posts: readonly PostDto[],
  routes: readonly RouteSummaryDto[],
  { rng, minGap = 2, maxGap = 4, routesComplete }: Options,
): InterleaveResult {
  const uniquePosts = uniqueById(posts)
  const uniqueRoutes = uniqueById(routes)
  const items: FeedItem[] = []
  let postIndex = 0
  let routeIndex = 0
  let needsMoreRoutes = false

  while (postIndex < uniquePosts.length) {
    const gap = minGap + Math.floor(rng() * (maxGap - minGap + 1))
    const start = postIndex
    const end = Math.min(postIndex + gap, uniquePosts.length)
    for (; postIndex < end; postIndex++) {
      const post = uniquePosts[postIndex]
      items.push({ type: 'post', key: `post:${post.id}`, post })
    }
    // Not a full gap yet: more posts may load, the slot is not reached
    if (postIndex - start < gap || postIndex >= uniquePosts.length) break

    if (routeIndex < uniqueRoutes.length) {
      const route = uniqueRoutes[routeIndex++]
      items.push({ type: 'route', key: `route:${route.id}`, route })
    } else if (!routesComplete) {
      needsMoreRoutes = true
      break
    }
  }
  return { items, needsMoreRoutes }
}
