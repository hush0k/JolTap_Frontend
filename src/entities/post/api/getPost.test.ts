import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { env } from '@/shared/config'
import { server } from '@/shared/api/mocks/server'
import { feedFor, postFixtures, postHandlers } from './mocks'
import { getPosts, getUserPosts } from './getPost'

// The root URL may be relative (VITE_API_ROOT_URL), so resolve the pathname against the origin
const postsPathname = new URL(`${env.apiRootUrl}/post`, location.origin).pathname

// Records the query string of every /posts request the client sends
let requestedParams: URLSearchParams[] = []

const listener = ({ request }: { request: Request }) => {
  const url = new URL(request.url)
  if (url.pathname === postsPathname) requestedParams.push(url.searchParams)
}

beforeEach(() => {
  requestedParams = []
  server.events.on('request:start', listener)
  server.use(...postHandlers)
})

afterEach(() => {
  server.events.removeListener('request:start', listener)
})

describe('getPosts', () => {
  it('without tab and filters returns the default post list', async () => {
    const page = await getPosts()

    expect(page.content.map((p) => p.id)).toEqual(postFixtures.slice(0, 10).map((p) => p.id))
    expect(page.totalElements).toBe(postFixtures.length)
    expect(page.page).toBe(0)
  })

  it('without tab and filters sends only page and size', async () => {
    await getPosts()

    expect(requestedParams).toHaveLength(1)
    expect(requestedParams[0].get('page')).toBe('0')
    expect(requestedParams[0].get('size')).toBe('10')
    expect(requestedParams[0].has('tab')).toBe(false)
    expect(requestedParams[0].has('category')).toBe(false)
  })

  it('treats an empty filters array as no filter', async () => {
    const page = await getPosts({ tab: undefined, filters: [] })

    expect(requestedParams[0].has('category')).toBe(false)
    expect(page.content.map((p) => p.id)).toEqual(postFixtures.slice(0, 10).map((p) => p.id))
  })

  it('passes page, size, tab and comma-separated categories to the server', async () => {
    const page = await getPosts({ page: 1, size: 2, tab: 'nearby', filters: ['lakes', 'hikes'] })

    expect(requestedParams[0].get('page')).toBe('1')
    expect(requestedParams[0].get('size')).toBe('2')
    expect(requestedParams[0].get('tab')).toBe('nearby')
    expect(requestedParams[0].get('category')).toBe('lakes,hikes')
    expect(page.page).toBe(1)
    expect(page.size).toBe(2)
    const expected = feedFor('nearby', ['lakes', 'hikes'])
    expect(page.totalElements).toBe(expected.length)
    expect(page.content.map((p) => p.id)).toEqual(expected.slice(2, 4).map((p) => p.id))
  })

  it('returns feed posts when a tab is requested', async () => {
    const page = await getPosts({ tab: 'friends' })

    expect(page.content.map((p) => p.id)).toEqual(feedFor('friends', []).slice(0, 10).map((p) => p.id))
  })

  it('treats filters without a tab as the for-you tab', async () => {
    const page = await getPosts({ filters: ['lakes', 'auto'] })

    expect(requestedParams[0].has('tab')).toBe(false)
    expect(page.content.map((p) => p.id)).toEqual(feedFor('for-you', ['lakes', 'auto']).slice(0, 10).map((p) => p.id))
  })

  it('rejects when the server responds with an error', async () => {
    server.use(http.get(`${env.apiRootUrl}/post`, () => HttpResponse.json({ message: 'boom' }, { status: 500 })))

    await expect(getPosts({ tab: 'for-you' })).rejects.toMatchObject({ response: { status: 500 } })
  })
})

describe('getUserPosts', () => {
  it('walks every page and keeps only the posts of the user', async () => {
    const own = postFixtures.filter((p) => p.author.id === postFixtures[0].author.id)
    const pages = new Set<string | null>()
    server.events.on('request:start', ({ request }) => {
      const url = new URL(request.url)
      if (url.pathname === postsPathname) pages.add(url.searchParams.get('page'))
    })

    const posts = await getUserPosts(postFixtures[0].author.id)

    expect(posts.map((p) => p.id).sort()).toEqual(own.map((p) => p.id).sort())
    expect(pages.has('0')).toBe(true)
  })
})
