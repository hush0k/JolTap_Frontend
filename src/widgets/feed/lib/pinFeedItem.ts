import type { FeedItem } from '../model/types'

// A shared publication goes first; the same one is dropped from the rest of the feed
export function pinFeedItem(items: readonly FeedItem[], pinned: FeedItem | null): readonly FeedItem[] {
  if (!pinned) return items
  return [pinned, ...items.filter((item) => item.key !== pinned.key)]
}
