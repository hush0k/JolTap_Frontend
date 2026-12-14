import type { PostDto } from '@/entities/post'
import type { RouteSummaryDto } from '@/entities/route'

export type ExploreTile =
  | { type: 'post'; key: string; post: PostDto }
  | { type: 'route'; key: string; route: RouteSummaryDto }

// One route, then two posts, repeated; whichever list is longer fills the tail
export function mixTiles(routes: RouteSummaryDto[], posts: PostDto[]): ExploreTile[] {
  const tiles: ExploreTile[] = []
  let r = 0
  let p = 0
  while (r < routes.length || p < posts.length) {
    if (r < routes.length) tiles.push({ type: 'route', key: `route-${routes[r].id}`, route: routes[r++] })
    for (let i = 0; i < 2 && p < posts.length; i++) tiles.push({ type: 'post', key: `post-${posts[p].id}`, post: posts[p++] })
  }
  return tiles
}
