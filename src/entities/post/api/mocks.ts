import { http, HttpResponse } from 'msw'
import type { PageResponse } from '@/shared/api'
import { rankHandlers, rankResponseFixtures } from '@/shared/api/mocks/rankMocks'
import { env } from '@/shared/config'
import { FEED_CATEGORIES, FEED_TABS } from '../model/types'
import type { CommentDto, FeedCategory, FeedTab, PostAuthor, PostDto, PostImage, PostResponse } from '../model/types'

const authors: PostAuthor[] = [
  {
    id: 'u1',
    username: 'aigerim',
    displayName: 'Aigerim Sadykova',
    avatarUrl: null,
    rank: { level: 4 },
  },
  {
    id: 'u2',
    username: 'nomad_dan',
    displayName: null,
    avatarUrl: null,
    rank: { level: 1 },
  },
]

const photo = (n: number): PostImage => ({
  id: `img-${n}`,
  url: `/mocks/post-${n}.svg`,
  alt: null,
  width: 1200,
  height: 900,
})

const LONG_TEXT =
  'We started at dawn from the lower camp and reached the pass by noon. The trail follows the river, then climbs through juniper forest. Bring warm layers: the wind at the top is sharp even in summer.'

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()

export const postFixtures: PostDto[] = [
  {
    id: 'p-none',
    author: authors[0],
    text: 'Quiet morning by the lake.',
    images: [],
    location: null,
    createdAt: hoursAgo(1),
    likesCount: 3,
    commentsCount: 0,
    likedByMe: false,
    savedByMe: false,
  },
  {
    id: 'p-one',
    author: authors[1],
    text: 'Sunrise above the clouds.',
    images: [photo(1)],
    location: 'Altyn-Emel',
    createdAt: hoursAgo(5),
    likesCount: 128,
    commentsCount: 14,
    likedByMe: true,
    savedByMe: false,
  },
  {
    id: 'p-two',
    author: authors[0],
    text: null,
    images: [photo(1), photo(2)],
    location: 'Charyn Canyon',
    createdAt: hoursAgo(30),
    likesCount: 0,
    commentsCount: 2,
    likedByMe: false,
    savedByMe: true,
  },
  {
    id: 'p-three',
    author: authors[0],
    text: LONG_TEXT,
    images: [photo(1), photo(2), photo(3)],
    location: 'Big Almaty Lake',
    createdAt: hoursAgo(72),
    likesCount: 1024,
    commentsCount: 87,
    likedByMe: true,
    savedByMe: true,
  },
  {
    id: 'p-seven',
    author: authors[1],
    text: LONG_TEXT,
    images: [1, 2, 3, 4, 5, 6, 7].map(photo),
    location: 'Kolsai Lakes',
    createdAt: hoursAgo(400),
    likesCount: 56,
    commentsCount: 9,
    likedByMe: false,
    savedByMe: false,
  },
]

// Feed fixtures: category and tab membership are stored with each post so that
// different tabs/filters return visibly different sets.
const FEED_SIZE = 24

type FeedFixture = { post: PostDto; category: FeedCategory; tabs: readonly FeedTab[] }

const feedItems: FeedFixture[] = Array.from({ length: FEED_SIZE }, (_, i) => {
  const category = FEED_CATEGORIES[i % FEED_CATEGORIES.length]
  const tabs: FeedTab[] = ['for-you']
  if (i % 2 === 0) tabs.push('nearby')
  if (i % 3 === 0) tabs.push('friends')
  return {
    category,
    tabs,
    post: {
      id: `feed-${i}`,
      author: authors[i % authors.length],
      text: `Feed post ${i} (${category})`,
      images: i % 2 === 0 ? [photo((i % 7) + 1)] : [],
      location: null,
      createdAt: hoursAgo(i + 1),
      likesCount: i,
      commentsCount: 0,
      likedByMe: false,
      savedByMe: false,
    },
  }
})

export const feedFixtures: PostDto[] = feedItems.map((item) => item.post)

// Posts of a tab, optionally narrowed to any of the given categories
export function feedFor(tab: FeedTab, filters: readonly FeedCategory[]): PostDto[] {
  return feedItems
    .filter((item) => item.tabs.includes(tab) && (filters.length === 0 || filters.includes(item.category)))
    .map((item) => item.post)
}

const root = env.apiRootUrl

const CITY_PREFIX = 'city:'

// Back to what the backend returns: the location becomes a city id that the translation handler resolves
function toPostResponse(post: PostDto): PostResponse {
  const [firstName, ...rest] = (post.author.displayName ?? '').split(' ')
  return {
    id: post.id,
    user: {
      id: post.author.id,
      nickname: post.author.username,
      firstName: firstName || null,
      lastName: rest.join(' ') || null,
      avatar: post.author.avatarUrl,
      rankId: rankResponseFixtures[post.author.rank.level - 1].id,
    },
    countryId: 'country-mock',
    cityId: `${CITY_PREFIX}${post.location ?? ''}`,
    content: post.text,
    imgUrls: post.images.map((image) => image.url),
    imgThumbUrls: post.images.map((image) => image.url),
    sharedCount: 0,
    exp: 0,
    createdAt: post.createdAt,
    updatedAt: post.createdAt,
    likesCount: post.likesCount,
    commentsCount: post.commentsCount,
    likedByMe: post.likedByMe,
    savedByMe: post.savedByMe,
  }
}

const commenters: PostAuthor[] = [
  { id: 'u3', username: 'madina_k', displayName: 'Мадина К.', avatarUrl: null, rank: { level: 2 } },
  { id: 'u4', username: 'timur_b', displayName: 'Тимур Б.', avatarUrl: null, rank: { level: 1 } },
]

const commentFixtures: CommentDto[] = [
  { id: 'c1', author: commenters[0], text: 'Прошли в мае, у моста лучше быть до полудня.', createdAt: hoursAgo(3) },
  { id: 'c2', author: commenters[1], text: 'Сколько стоит въезд в нацпарк?', createdAt: hoursAgo(1) },
]

export const postHandlers = [
  // The post mapper needs the rank scale
  ...rankHandlers,
  // Posts only know the city id; this serves the name back
  http.get(`${root}/cities/:cityId/translations/:language`, ({ params }) => {
    const name = String(params.cityId).slice(CITY_PREFIX.length)
    if (!name) return HttpResponse.json({ message: 'City not found' }, { status: 404 })
    return HttpResponse.json({ name })
  }),
  http.get(`${root}/post`, ({ request }) => {
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? 0)
    const size = Number(url.searchParams.get('size') ?? 10)
    const tabParam = url.searchParams.get('tab')
    const tab = FEED_TABS.find((t) => t === tabParam)
    const requested = (url.searchParams.get('category') ?? '').split(',').filter(Boolean)
    const categories = FEED_CATEGORIES.filter((c) => requested.includes(c))
    let source: PostDto[]
    if (tabParam === null && requested.length === 0) source = postFixtures
    // Only unknown categories were requested: nothing can match
    else if (requested.length > 0 && categories.length === 0) source = []
    else source = feedFor(tab ?? 'for-you', categories)
    const body: PageResponse<PostResponse> = {
      content: source.slice(page * size, page * size + size).map(toPostResponse),
      page,
      size,
      totalElements: source.length,
      totalPages: Math.ceil(source.length / size),
    }
    return HttpResponse.json(body)
  }),
  http.get(`${root}/post/:id/comments`, ({ params }) => {
    const post = postFixtures.find((p) => p.id === params.id)
    if (!post) return HttpResponse.json({ message: 'Post not found' }, { status: 404 })
    return HttpResponse.json(post.commentsCount > 0 ? commentFixtures : [])
  }),
  http.get(`${root}/post/:id`, ({ params }) => {
    const post = postFixtures.find((p) => p.id === params.id)
    if (!post) return HttpResponse.json({ message: 'Post not found' }, { status: 404 })
    return HttpResponse.json(toPostResponse(post))
  }),
]
