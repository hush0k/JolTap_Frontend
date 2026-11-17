import type { PostDto } from '@/entities/post'
import type { RouteSummaryDto } from '@/entities/route'

export type FeedItem =
  | { type: 'post'; key: string; post: PostDto }
  | { type: 'route'; key: string; route: RouteSummaryDto }
