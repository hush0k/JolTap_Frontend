import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'
import type { UserCounts, UserResponse } from '../model/types'

const root = { baseURL: env.apiRootUrl }
// Only the total is needed, so ask for a single element
const countParams = { size: 1 }

type Total = { totalElements: number }

export type UserProfile = { user: UserResponse; counts: UserCounts }

// The backend has no counters on the user, so they come from the totals of the related lists
export async function getUser(id: string): Promise<UserProfile> {
  const userId = encodeURIComponent(id)
  const [user, followers, following, routes] = await Promise.all([
    apiClient.get<UserResponse>(`/users/${userId}`, root),
    apiClient.get<{ followersList: Total }>(`/followers/${userId}`, {
      ...root,
      params: { ...countParams, currentUserId: id },
    }),
    apiClient.get<{ followingList: Total }>(`/followers/${userId}/following`, { ...root, params: countParams }),
    apiClient.get<Total>(`/routes/user/${userId}`, { ...root, params: countParams }),
  ])
  return {
    user: user.data,
    counts: {
      followersCount: followers.data.followersList.totalElements,
      followingCount: following.data.followingList.totalElements,
      routesCount: routes.data.totalElements,
    },
  }
}
