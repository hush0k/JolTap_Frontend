import { useCurrentUser, useProfileOverview } from '@/entities/user'
import { ActivityCard } from './ActivityCard'
import { CommunityCard } from './CommunityCard'
import { TravelCard } from './TravelCard'

// "Overview" tab. Travel totals, activity and likes are not on the backend yet and show only with mock data.
export function ProfileOverview() {
  const { data: user } = useCurrentUser()
  const { data: overview } = useProfileOverview(user?.id)
  if (!user) return null

  return (
    <div className="flex flex-col gap-3">
      {overview && <TravelCard data={overview} />}
      <div className="grid gap-3 lg:grid-cols-2">
        {overview && <ActivityCard activity={overview.activity} />}
        <CommunityCard followers={user.followersCount} following={user.followingCount} likes={overview?.likesReceived} />
      </div>
    </div>
  )
}
