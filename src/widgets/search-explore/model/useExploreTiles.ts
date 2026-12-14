import { useMemo } from 'react'
import { usePostsFeed } from '@/entities/post'
import { useRoutesFeed } from '@/entities/route'
import { mixTiles } from '../lib/mixTiles'

// First page of routes and posts as one mixed list for the search screen
export function useExploreTiles() {
  const posts = usePostsFeed({ tab: 'for-you', filters: [] })
  const routes = useRoutesFeed()
  const tiles = useMemo(
    () => mixTiles(routes.data?.pages[0]?.content ?? [], posts.data?.pages[0]?.content ?? []),
    [routes.data, posts.data],
  )
  return { tiles, isPending: posts.isPending && routes.isPending, isError: posts.isError && routes.isError }
}
