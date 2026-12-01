import type {
  RouteAuthor,
  RouteBudget,
  RouteComment,
  RouteDifficulty,
  RoutePhoto,
  RouteStop,
  RouteStopType,
  RouteSummaryDto,
} from '../model/types'

const guide: RouteAuthor = {
  id: 'ra1',
  displayName: 'Aigerim Sadykova',
  username: 'aigerim',
  avatarUrl: null,
  role: 'guide',
  rank: { level: 4, title: 'Explorer' },
}

const traveler: RouteAuthor = {
  id: 'ra2',
  displayName: 'Dan Nomad',
  username: 'nomad_dan',
  avatarUrl: null,
  role: 'traveler',
}

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()

const photos = (count: number, seed: number): RoutePhoto[] =>
  Array.from({ length: count }, (_, i) => ({ id: `rp-${seed}-${i}`, url: `/mocks/post-${((seed + i) % 7) + 1}.svg`, alt: null }))

const STOP_TYPES: RouteStopType[] = ['viewpoint', 'camp', 'food', 'sight']

// First stop is the start, last is the finish; km grows evenly towards `distanceKm`.
const stops = (count: number, distanceKm: number, seed: number): RouteStop[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `rs-${seed}-${i}`,
    name: `Stop ${i + 1}`,
    type: i === 0 ? 'start' : i === count - 1 ? 'finish' : STOP_TYPES[i % STOP_TYPES.length],
    note: i % 2 === 0 ? null : 'Good place for a short break.',
    lat: 43.2 + i * 0.05,
    lng: 76.9 + i * 0.07,
    km: Math.round((distanceKm * i) / Math.max(count - 1, 1)),
    time: i % 3 === 2 ? null : `${String(8 + i).padStart(2, '0')}:00`,
  }))

const comments = (count: number, seed: number): RouteComment[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `rc-${seed}-${i}`,
    author: { id: `rcu-${i}`, displayName: `Traveler ${i + 1}`, username: `traveler_${i + 1}`, avatarUrl: null },
    text: `Great route, thanks for sharing (${i + 1}).`,
    createdAt: hoursAgo(i + 2),
  }))

const budget: RouteBudget = {
  total: 480_000,
  perPerson: 120_000,
  currency: 'KZT',
  people: 4,
  categories: [
    {
      id: 'transport',
      name: 'Transport',
      pct: 60,
      items: [
        {
          id: 'fuel',
          expenseKind: 'car',
          title: 'Fuel',
          kind: 'estimate',
          lines: ['Round trip, about 780 km'],
          calc: '780 km x 8 l / 100 km x 300',
          rating: null,
          links: [],
          amount: 188_000,
        },
        {
          id: 'rental',
          expenseKind: 'rent',
          title: 'Car rental',
          kind: 'perDay',
          lines: ['SUV, 3 days'],
          calc: '3 x 33 000',
          rating: 4,
          links: [{ title: 'Rental site', url: 'https://example.com/rental' }],
          amount: 100_000,
        },
      ],
    },
    {
      id: 'lodging',
      name: 'Lodging',
      pct: 40,
      items: [
        {
          id: 'guesthouse',
          expenseKind: 'hotel',
          title: 'Guesthouse',
          kind: 'perPerson',
          lines: ['2 nights'],
          calc: '4 x 2 x 24 000',
          rating: 5,
          links: [],
          amount: 192_000,
        },
      ],
    },
  ],
}

const STORY =
  'We left Almaty early in the morning and drove towards the canyon. The road is good until the last twenty kilometres, then it turns to gravel. Plan an extra hour for photo stops, the light on the red rocks is best before noon.'

type RouteOptions = {
  id: string
  title: string
  author: RouteAuthor
  difficulty: RouteDifficulty
  region: string
  distanceKm: number
  stopCount: number
  photoCount: number
  seed: number
  rating?: { avg: number; count: number } | null
  budget?: RouteBudget | null
  commentsCount?: number
  dates?: { start: string; end: string } | null
  durationDays?: number
}

const route = (o: RouteOptions): RouteSummaryDto => {
  const commentsCount = o.commentsCount ?? 0
  return {
    id: o.id,
    title: o.title,
    author: o.author,
    createdAt: hoursAgo(o.seed * 6),
    rating: o.rating === undefined ? { avg: 4.6, count: 86 } : o.rating,
    difficulty: o.difficulty,
    region: o.region,
    dates: o.dates === undefined ? { start: '2026-09-25', end: '2026-09-27' } : o.dates,
    durationDays: o.durationDays ?? 3,
    participants: 4,
    distanceKm: o.distanceKm,
    stops: stops(o.stopCount, o.distanceKm, o.seed),
    photos: photos(o.photoCount, o.seed),
    story: STORY,
    budget: o.budget === undefined ? budget : o.budget,
    followersCount: 120 + o.seed,
    savesCount: 45 + o.seed,
    likesCount: 210 + o.seed,
    commentsCount,
    comments: comments(Math.min(commentsCount, 5), o.seed),
    likedByMe: false,
    savedByMe: false,
    followedByMe: false,
    myRating: null,
  }
}

export const routeFixtures: RouteSummaryDto[] = [
  route({ id: 'r-full', title: 'Charyn Canyon weekend', author: guide, difficulty: 'medium', region: 'Almaty region', distanceKm: 390, stopCount: 5, photoCount: 5, seed: 1, commentsCount: 12 }),
  route({ id: 'r-no-budget', title: 'Kolsai Lakes trek', author: guide, difficulty: 'hard', region: 'Almaty region', distanceKm: 300, stopCount: 4, photoCount: 3, seed: 2, budget: null, commentsCount: 4 }),
  route({ id: 'r-no-rating', title: 'Altyn-Emel dunes', author: traveler, difficulty: 'easy', region: 'Almaty region', distanceKm: 280, stopCount: 4, photoCount: 2, seed: 3, rating: null, commentsCount: 2 }),
  route({ id: 'r-two-stops', title: 'Big Almaty Lake day trip', author: traveler, difficulty: 'easy', region: 'Almaty', distanceKm: 30, stopCount: 2, photoCount: 1, seed: 4, durationDays: 1, dates: { start: '2026-10-03', end: '2026-10-03' }, commentsCount: 1 }),
  route({ id: 'r-seven-stops', title: 'Silk road by car', author: guide, difficulty: 'hard', region: 'Turkestan region', distanceKm: 780, stopCount: 7, photoCount: 6, seed: 5, durationDays: 7, dates: { start: '2026-09-28', end: '2026-10-04' }, commentsCount: 8 }),
  route({ id: 'r-no-comments', title: 'Kok-Zhailau plateau', author: traveler, difficulty: 'medium', region: 'Almaty', distanceKm: 45, stopCount: 3, photoCount: 3, seed: 6, commentsCount: 0 }),
  route({ id: 'r-no-dates', title: 'Medeu to Shymbulak', author: guide, difficulty: 'easy', region: 'Almaty', distanceKm: 15, stopCount: 3, photoCount: 2, seed: 7, dates: null, durationDays: 1, commentsCount: 3 }),
  route({ id: 'r-last', title: 'Sharyn and Black Canyon', author: traveler, difficulty: 'medium', region: 'Almaty region', distanceKm: 420, stopCount: 6, photoCount: 4, seed: 8, commentsCount: 6 }),
  route({ id: 'r-new', title: 'Tamgaly Tas petroglyphs', author: guide, difficulty: 'easy', region: 'Almaty region', distanceKm: 170, stopCount: 3, photoCount: 4, seed: 9, durationDays: 1, commentsCount: 5 }),
]
