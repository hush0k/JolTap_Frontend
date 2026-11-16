import { http, HttpResponse } from 'msw'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import { FEED_CATEGORIES } from '../model/types'
import type { FeedCategory, FeedTab, PostAuthor, PostDto, PostImage } from '../model/types'

const authors: PostAuthor[] = [
  {
    id: 'u1',
    username: 'aigerim',
    displayName: 'Aigerim Sadykova',
    avatarUrl: null,
    rank: { level: 4, title: 'Explorer' },
  },
  {
    id: 'u2',
    username: 'nomad_dan',
    displayName: null,
    avatarUrl: null,
    rank: { level: 1, title: 'Newcomer' },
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

// Feed fixtures: category and tab membership are derived from the index so that
// different tabs/filters return visibly different sets.
const FEED_SIZE = 24

const feedMeta = Array.from({ length: FEED_SIZE }, (_, i) => ({
  category: FEED_CATEGORIES[i % FEED_CATEGORIES.length],
  tabs: ['for-you', ...(i % 2 === 0 ? ['nearby'] : []), ...(i % 3 === 0 ? ['friends'] : [])] as FeedTab[],
}))

export const feedFixtures: PostDto[] = feedMeta.map((meta, i) => ({
  id: `feed-${i}`,
  author: authors[i % authors.length],
  text: `Feed post ${i} (${meta.category})`,
  images: i % 2 === 0 ? [photo((i % 7) + 1)] : [],
  location: null,
  createdAt: hoursAgo(i + 1),
  likesCount: i,
  commentsCount: 0,
  likedByMe: false,
  savedByMe: false,
}))

const base = env.apiUrl

export const postHandlers = [
  http.get(`${base}/posts`, ({ request }) => {
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? 0)
    const size = Number(url.searchParams.get('size') ?? 10)
    const tab = url.searchParams.get('tab') as FeedTab | null
    const categories = (url.searchParams.get('category') ?? '').split(',').filter(Boolean) as FeedCategory[]
    const isFeed = tab !== null || categories.length > 0
    const source = isFeed
      ? feedFixtures.filter((_, i) => {
          const meta = feedMeta[i]
          return meta.tabs.includes(tab ?? 'for-you') && (categories.length === 0 || categories.includes(meta.category))
        })
      : postFixtures
    const body: PageResponse<PostDto> = {
      content: source.slice(page * size, page * size + size),
      page,
      size,
      totalElements: source.length,
      totalPages: Math.ceil(source.length / size),
    }
    return HttpResponse.json(body)
  }),
  http.get(`${base}/posts/:id`, ({ params }) => {
    const post = postFixtures.find((p) => p.id === params.id)
    if (!post) return HttpResponse.json({ message: 'Post not found' }, { status: 404 })
    return HttpResponse.json(post)
  }),
]
