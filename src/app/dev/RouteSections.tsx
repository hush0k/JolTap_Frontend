// TEMPORARY — delete after review.
import { RouteCard, RouteCardSkeleton } from '@/entities/route'
import { routeFixtures } from '@/entities/route/mocks'
import { Row, Section } from './Section'

const LABELS: Record<string, string> = {
  'r-full': 'full (guide, budget, rating, 5 photos)',
  'r-no-budget': 'no budget',
  'r-no-rating': 'no rating (traveler)',
  'r-two-stops': '2 stops, 1 day',
  'r-seven-stops': '7 stops',
  'r-no-comments': 'no comments',
}

export function RouteSections() {
  return (
    <Section title="RouteCard (entities/route)">
      {routeFixtures
        .filter((r) => r.id in LABELS)
        .map((r) => (
          <Row key={r.id} label={LABELS[r.id]}>
            <div className="w-full max-w-[680px]"><RouteCard route={r} /></div>
          </Row>
        ))}
      <Row label="expanded by default">
        <div className="w-full max-w-[680px]"><RouteCard route={routeFixtures[0]} defaultOpen /></div>
      </Row>
      <Row label="skeleton">
        <div className="w-full max-w-[680px]"><RouteCardSkeleton /></div>
      </Row>
    </Section>
  )
}
