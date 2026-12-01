// Temporary mock data for all pages. Shapes follow the ASSUMPTION types in
// entities/*/model/types.ts and are NOT verified against the backend contract.

export const currentUser = {
  id: 'u1',
  username: 'aigerim',
  displayName: 'Aigerim Nurova',
  avatarUrl: null,
  rank: { level: 3, title: 'Explorer' },
  followersCount: 248,
  followingCount: 131,
  routesCount: 12,
  rankProgress: { points: 320, nextLevelPoints: 500 },
}

export const users = [
  currentUser,
  {
    id: 'u2',
    username: 'daniyar',
    displayName: 'Daniyar Sadykov',
    avatarUrl: null,
    rank: { level: 5, title: 'Legend' },
    followersCount: 1520,
    followingCount: 87,
    routesCount: 41,
  },
  {
    id: 'u3',
    username: 'madina_trip',
    displayName: 'Madina Akhmetova',
    avatarUrl: null,
    rank: { level: 4, title: 'Guide' },
    followersCount: 804,
    followingCount: 210,
    routesCount: 27,
  },
  {
    id: 'u4',
    username: 'timur.k',
    displayName: 'Timur Kenzhebayev',
    avatarUrl: null,
    rank: { level: 2, title: 'Wanderer' },
    followersCount: 96,
    followingCount: 143,
    routesCount: 5,
  },
  {
    id: 'u5',
    username: 'alina_v',
    displayName: 'Alina Volkova',
    avatarUrl: null,
    rank: { level: 3, title: 'Explorer' },
    followersCount: 312,
    followingCount: 178,
    routesCount: 14,
  },
  {
    id: 'u6',
    username: 'arman_off',
    displayName: null,
    avatarUrl: null,
    rank: null,
    followersCount: 3,
    followingCount: 20,
    routesCount: 0,
  },
]

export const posts = [
  {
    id: 'p1',
    author: { id: 'u2', username: 'daniyar', displayName: 'Daniyar Sadykov', avatarUrl: null, rank: { level: 5, title: 'Legend' } },
    text: 'Sunrise above Big Almaty Lake. Worth every minute of the 5 am climb.',
    images: [
      { id: 'pi1', url: 'https://picsum.photos/seed/bal1/1200/800', alt: 'Big Almaty Lake at sunrise', width: 1200, height: 800 },
      { id: 'pi2', url: 'https://picsum.photos/seed/bal2/1200/800', alt: 'Trail to the lake', width: 1200, height: 800 },
    ],
    location: 'Big Almaty Lake',
    createdAt: '2026-11-20T06:42:00Z',
    likesCount: 128,
    commentsCount: 14,
    likedByMe: true,
    savedByMe: false,
  },
  {
    id: 'p2',
    author: { id: 'u3', username: 'madina_trip', displayName: 'Madina Akhmetova', avatarUrl: null, rank: { level: 4, title: 'Guide' } },
    text: 'Kolsai Lakes in late autumn: no crowds, quiet water, first snow on the peaks.',
    images: [{ id: 'pi3', url: 'https://picsum.photos/seed/kolsai/1200/800', alt: 'Kolsai Lake', width: 1200, height: 800 }],
    location: 'Kolsai Lakes',
    createdAt: '2026-11-19T15:10:00Z',
    likesCount: 76,
    commentsCount: 9,
    likedByMe: false,
    savedByMe: true,
  },
  {
    id: 'p3',
    author: { id: 'u5', username: 'alina_v', displayName: 'Alina Volkova', avatarUrl: null, rank: { level: 3, title: 'Explorer' } },
    text: 'Weekend in Turkistan. The mausoleum at night is something else.',
    images: [],
    location: 'Turkistan',
    createdAt: '2026-11-18T19:30:00Z',
    likesCount: 41,
    commentsCount: 3,
    likedByMe: false,
    savedByMe: false,
  },
  {
    id: 'p4',
    author: { id: 'u4', username: 'timur.k', displayName: 'Timur Kenzhebayev', avatarUrl: null, rank: { level: 2, title: 'Wanderer' } },
    text: null,
    images: [{ id: 'pi4', url: 'https://picsum.photos/seed/charyn/1200/800', alt: 'Charyn Canyon', width: 1200, height: 800 }],
    location: 'Charyn Canyon',
    createdAt: '2026-11-17T09:05:00Z',
    likesCount: 19,
    commentsCount: 1,
    likedByMe: false,
    savedByMe: false,
  },
]

export const routes = [
  {
    id: 'r1',
    title: 'Big Almaty Lake in a day',
    author: { id: 'u2', displayName: 'Daniyar Sadykov', username: 'daniyar', avatarUrl: null, role: 'guide', rank: { level: 5, title: 'Legend' } },
    createdAt: '2026-11-10T08:00:00Z',
    rating: { avg: 4.8, count: 56 },
    difficulty: 'medium',
    region: 'Almaty region',
    dates: { start: '2026-10-12', end: '2026-10-12' },
    durationDays: 1,
    participants: 4,
    distanceKm: 18,
    stops: [
      { id: 's1', name: 'Trailhead', type: 'start', note: 'Parking by the observatory road', lat: 43.0546, lng: 76.9863, km: 0, time: '05:00' },
      { id: 's2', name: 'Viewpoint', type: 'viewpoint', note: 'Best sunrise spot', lat: 43.0442, lng: 76.9921, km: 7, time: '07:15' },
      { id: 's3', name: 'Big Almaty Lake', type: 'sight', note: null, lat: 43.0521, lng: 76.9921, km: 9, time: '08:00' },
      { id: 's4', name: 'Lunch at the cafe', type: 'food', note: 'Try the local plov', lat: 43.0612, lng: 76.9954, km: 12, time: '12:30' },
      { id: 's5', name: 'Return', type: 'finish', note: null, lat: 43.0546, lng: 76.9863, km: 18, time: '16:00' },
    ],
    photos: [
      { id: 'rp1', url: 'https://picsum.photos/seed/r1a/1200/800', alt: 'Lake view' },
      { id: 'rp2', url: 'https://picsum.photos/seed/r1b/1200/800', alt: 'Trail' },
    ],
    story: 'A classic day hike that starts before dawn and ends with a warm lunch. Take warm clothes: it is windy at the top.',
    budget: {
      total: 60000,
      perPerson: 15000,
      currency: 'KZT',
      people: 4,
      categories: [
        {
          id: 'b1',
          name: 'Transport',
          pct: 50,
          items: [
            { id: 'bi1', title: 'Taxi to the trailhead', kind: 'fixed', lines: ['Round trip'], calc: '2 x 15 000', rating: 4, links: [], amount: 30000 },
          ],
        },
        {
          id: 'b2',
          name: 'Food',
          pct: 50,
          items: [
            { id: 'bi2', title: 'Lunch', kind: 'perPerson', lines: ['Plov and tea'], calc: '4 x 7 500', rating: 5, links: [{ title: 'Cafe on 2GIS', url: 'https://2gis.kz' }], amount: 30000 },
          ],
        },
      ],
    },
    followersCount: 210,
    savesCount: 84,
    likesCount: 190,
    commentsCount: 2,
    comments: [
      { id: 'rc1', author: { id: 'u3', displayName: 'Madina Akhmetova', username: 'madina_trip', avatarUrl: null }, text: 'Did this last week, great description!', createdAt: '2026-11-12T10:00:00Z' },
      { id: 'rc2', author: { id: 'u4', displayName: 'Timur Kenzhebayev', username: 'timur.k', avatarUrl: null }, text: 'Is the trail open in winter?', createdAt: '2026-11-13T12:20:00Z' },
    ],
    likedByMe: true,
    savedByMe: false,
    followedByMe: false,
    myRating: 5,
  },
  {
    id: 'r2',
    title: 'Kolsai and Kaindy, 3 days',
    author: { id: 'u3', displayName: 'Madina Akhmetova', username: 'madina_trip', avatarUrl: null, role: 'guide', rank: { level: 4, title: 'Guide' } },
    createdAt: '2026-11-05T11:00:00Z',
    rating: { avg: 4.6, count: 31 },
    difficulty: 'hard',
    region: 'Almaty region',
    dates: { start: '2026-09-20', end: '2026-09-22' },
    durationDays: 3,
    participants: 6,
    distanceKm: 64,
    stops: [
      { id: 's6', name: 'Saty village', type: 'start', note: 'Meet the driver here', lat: 42.9, lng: 78.3, km: 0, time: '09:00' },
      { id: 's7', name: 'Lower Kolsai', type: 'sight', note: null, lat: 42.98, lng: 78.32, km: 12, time: '12:00' },
      { id: 's8', name: 'Camp by the middle lake', type: 'camp', note: 'Tents only', lat: 42.99, lng: 78.33, km: 20, time: '18:00' },
      { id: 's9', name: 'Kaindy Lake', type: 'viewpoint', note: 'Sunken forest', lat: 42.99, lng: 78.46, km: 64, time: '15:00' },
    ],
    photos: [{ id: 'rp3', url: 'https://picsum.photos/seed/r2a/1200/800', alt: 'Kolsai' }],
    story: null,
    budget: null,
    followersCount: 132,
    savesCount: 57,
    likesCount: 98,
    commentsCount: 0,
    comments: [],
    likedByMe: false,
    savedByMe: true,
    followedByMe: true,
    myRating: null,
  },
  {
    id: 'r3',
    title: 'Astana weekend city walk',
    author: { id: 'u5', displayName: 'Alina Volkova', username: 'alina_v', avatarUrl: null, role: 'traveler', rank: { level: 3, title: 'Explorer' } },
    createdAt: '2026-10-28T14:00:00Z',
    rating: { avg: 4.2, count: 12 },
    difficulty: 'easy',
    region: 'Astana',
    dates: null,
    durationDays: 2,
    participants: 2,
    distanceKm: 14,
    stops: [
      { id: 's10', name: 'Baiterek', type: 'sight', note: null, lat: 51.1283, lng: 71.4305, km: 0, time: null },
      { id: 's11', name: 'Khan Shatyr', type: 'sight', note: 'Good for rainy hours', lat: 51.1327, lng: 71.4034, km: 3, time: null },
    ],
    photos: [],
    story: 'Easy two-day plan for first-time visitors.',
    budget: null,
    followersCount: 40,
    savesCount: 18,
    likesCount: 33,
    commentsCount: 0,
    comments: [],
    likedByMe: false,
    savedByMe: false,
    followedByMe: false,
    myRating: null,
  },
]

// Home sidebar blocks
export const topTravelers = [
  { user: users[1], points: 4820 },
  { user: users[2], points: 3975 },
  { user: users[4], points: 2610 },
  { user: users[3], points: 1204 },
]

export const mateSuggestions = [
  { user: users[2], reason: '3 shared routes' },
  { user: users[4], reason: 'Same region: Almaty' },
  { user: users[3], reason: '2 mutual friends' },
]

export const popularRoutes = routes.map((r) => ({ id: r.id, title: r.title, rating: r.rating ? r.rating.avg : 0 }))

// Rating page leaderboard
export const leaderboard = [...users]
  .filter((u) => u.rank)
  .sort((a, b) => b.rank.level - a.rank.level || b.followersCount - a.followersCount)
  .map((user, i) => ({ place: i + 1, user, points: 5000 - i * 850 }))

// Friends page
export const friends = [users[1], users[2], users[4]].map((user) => ({ ...user, followedByMe: true }))

export const friendRequests = [{ id: 'fr1', user: users[3], createdAt: '2026-11-20T10:00:00Z' }]

export const rankLevels = [
  { level: 1, code: 'newbie', xp: 0, nextLevelXp: 100 },
  { level: 2, code: 'wanderer', xp: 100, nextLevelXp: 500 },
  { level: 3, code: 'explorer', xp: 500, nextLevelXp: 1500 },
  { level: 4, code: 'guide', xp: 1500, nextLevelXp: 4000 },
  { level: 5, code: 'legend', xp: 4000, nextLevelXp: null },
]

// Search page
export const searchResults = {
  users: [users[1], users[2]],
  routes: [routes[0], routes[1]],
  posts: [posts[0]],
}
