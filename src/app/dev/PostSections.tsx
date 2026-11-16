// TEMPORARY — delete after review.
import { PostCard, PostCardSkeleton } from '@/entities/post'
import type { PostDto } from '@/entities/post'
import { Row, Section } from './Section'

const LONG_TEXT =
  'Spent the whole weekend hiking around the lake and it was absolutely worth it. The trail starts near the old bridge, goes through a pine forest and ends at a small waterfall. We took a lot of photos, had a picnic on the rocks and met a few friendly locals who recommended a cafe nearby. Highly recommend going early in the morning to avoid the crowds and catch the sunrise over the water.'

const make = (id: string, count: number, overrides: Partial<PostDto> = {}): PostDto => ({
  id,
  author: {
    id: 'u1',
    username: 'aigerim',
    displayName: 'Aigerim S.',
    avatarUrl: null,
    rank: { level: 3, title: 'Explorer' },
  },
  text: 'Short caption for the post.',
  images: Array.from({ length: count }, (_, i) => ({
    id: `${id}-${i}`,
    url: `/mocks/post-${(i % 7) + 1}.svg`,
    alt: null,
  })),
  location: 'Charyn Canyon',
  createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
  likesCount: 128,
  commentsCount: 14,
  likedByMe: false,
  savedByMe: false,
  ...overrides,
})

export function PostSections() {
  return (
    <Section title="PostCard (entities/post)">
      <Row label="1 photo">
        <div className="w-full max-w-xl"><PostCard post={make('p1', 1)} /></div>
      </Row>
      <Row label="2 photos">
        <div className="w-full max-w-xl"><PostCard post={make('p2', 2)} /></div>
      </Row>
      <Row label="3 photos">
        <div className="w-full max-w-xl"><PostCard post={make('p3', 3)} /></div>
      </Row>
      <Row label="7 photos, long text, liked + saved">
        <div className="w-full max-w-xl">
          <PostCard post={make('p7', 7, { text: LONG_TEXT, likedByMe: true, savedByMe: true })} />
        </div>
      </Row>
      <Row label="no text, no location, no photos">
        <div className="w-full max-w-xl">
          <PostCard post={make('p0', 0, { text: null, location: null })} />
        </div>
      </Row>
      <Row label="skeleton">
        <div className="w-full max-w-xl"><PostCardSkeleton /></div>
      </Row>
    </Section>
  )
}
