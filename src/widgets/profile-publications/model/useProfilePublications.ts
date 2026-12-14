import { useMemo } from 'react'
import { useUserPosts } from '@/entities/post'
import { useUserRoutes } from '@/entities/route'
import { useProfileUser } from '@/entities/user'
import { buildPublications } from '../lib/buildPublications'

// Posts and routes of the given user (the signed-in one by default) as one list
export function useProfilePublications(userId?: string) {
  const { data: user } = useProfileUser(userId)
  const posts = useUserPosts(user?.id)
  const routes = useUserRoutes(user?.id)
  const items = useMemo(() => buildPublications(posts.data ?? [], routes.data ?? []), [posts.data, routes.data])
  return {
    user,
    items,
    isPending: !user || posts.isPending || routes.isPending,
    isError: posts.isError || routes.isError,
  }
}
