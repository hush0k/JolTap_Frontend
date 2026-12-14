import { apiClient, getCurrentUserId } from '@/shared/api'
import { env } from '@/shared/config'

const root = { baseURL: env.apiRootUrl }

// GET /followers/{id}/following wraps the page in followingList; one page of 100 is enough for now
type FollowingResponse = { followingList: { content: { id: string }[] } }

// Ids of the users the signed-in user follows
export async function getFollowingIds(): Promise<string[]> {
  const me = await getCurrentUserId()
  const { data } = await apiClient.get<FollowingResponse>(`/followers/${encodeURIComponent(me)}/following`, {
    ...root,
    params: { size: 100 },
  })
  return data.followingList.content.map((user) => user.id)
}

// POST /followers (FollowersCreateDto). There is no unfollow endpoint on the backend.
export async function followUser(followingId: string): Promise<void> {
  const followerId = await getCurrentUserId()
  try {
    await apiClient.post('/followers', { followerId, followingId }, root)
  } catch (error) {
    // 409: already following, which is the state we wanted
    if ((error as { response?: { status?: number } }).response?.status !== 409) throw error
  }
}
