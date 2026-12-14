import { useMemo } from 'react'
import { useUserPosts } from '@/entities/post'
import { useUserRoutes } from '@/entities/route'
import { useCurrentUser } from '@/entities/user'
import { buildPublications } from '../lib/buildPublications'

// Posts and routes of the signed-in user as one list
export function useProfilePublications() {
  const { data: user } = useCurrentUser()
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
