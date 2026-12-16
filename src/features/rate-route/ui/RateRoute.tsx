import { RouteRating } from '@/entities/route'
import { useRateRoute } from '../api/useRateRoute'

type RateRouteProps = {
  routeId: string
  // The viewer's current rating
  value: number | null
}

// Choosing the star that is already chosen removes the rating
export function RateRoute({ routeId, value }: RateRouteProps) {
  const rate = useRateRoute(routeId)
  return <RouteRating value={value} onChange={(next) => rate.mutate(next === value ? null : next)} />
}
