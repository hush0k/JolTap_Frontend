import { http, HttpResponse } from 'msw'
import type { PageResponse } from '@/shared/api'
import { env } from '@/shared/config'
import type { CommentResponse, CommentSort } from '../model/types'

const root = env.apiRootUrl
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()

const user = (id: string, firstName: string, lastName: string, rankId: string) => ({
  id,
  firstName,
  lastName,
  nickname: `${firstName.toLowerCase()}_${lastName.toLowerCase()}`,
  avatar: null,
  rankId,
})

const erlan = user('u-erlan', 'Ерлан', 'Жумабаев', 'rank-2')
const madina = user('u-madina', 'Мадина', 'Касымова', 'rank-3')
const aigerim = user('u-aigerim', 'Айгерим', 'Нурланова', 'rank-2')
const timur = user('u-timur', 'Тимур', 'Бекенов', 'rank-1')

const comment = (
  id: string,
  who: CommentResponse['user'],
  content: string,
  hours: number,
  extra: Partial<CommentResponse> = {},
): CommentResponse => ({
  id,
  clientId: null,
  postId: null,
  routeId: null,
  parentId: null,
  user: who,
  content,
  repliesCount: 0,
  likesCount: 0,
  likedByMe: false,
  createdAt: hoursAgo(hours),
  updatedAt: hoursAgo(hours),
  ...extra,
})

// Same data for every post and route; likes and new comments live until the page reloads
const comments: CommentResponse[] = [
  comment('c-1', erlan, 'Был там в октябре: ночью около нуля, у реки сильный ветер, палатку ставьте за скалами ближе к роще. Воду берите с запасом — родник у входа к вечеру почти пересыхает, а до ближайшего магазина больше десяти километров.', 2, { likesCount: 31 }),
  comment('c-2', madina, 'Прошли в мае. У моста лучше быть до полудня, потом очень жарко и почти нет тени.', 3, { likesCount: 12, repliesCount: 3 }),
  comment('c-3', aigerim, 'Добавила в маршрут точку с кемпингом и парковкой.', 1, { likesCount: 8 }),
]
const replies: CommentResponse[] = [
  comment('r-1', aigerim, 'Спасибо! Мы как раз выходили в семь утра.', 2, { parentId: 'c-2', likesCount: 4 }),
  comment('r-2', timur, 'А машину где оставляли?', 1, { parentId: 'c-2', likesCount: 1 }),
  comment('r-3', madina, 'На парковке у входа, тысяча тенге в сутки.', 0.7, { parentId: 'c-2', likesCount: 2 }),
]

function page<T>(items: T[], url: URL): PageResponse<T> {
  const no = Number(url.searchParams.get('page') ?? 0)
  const size = Number(url.searchParams.get('size') ?? 10)
  return {
    content: items.slice(no * size, no * size + size),
    page: no,
    size,
    totalElements: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / size)),
  }
}

const sorted = (sort: CommentSort) =>
  [...comments].sort((a, b) =>
    sort === 'popular' ? b.likesCount - a.likesCount : b.createdAt.localeCompare(a.createdAt),
  )

const create = (kind: 'postId' | 'routeId') =>
  http.post(`${root}/${kind === 'postId' ? 'post' : 'route'}/:id/comments`, async ({ params, request }) => {
    const body = (await request.json()) as { content: string; parentId?: string; clientId?: string }
    const parent = body.parentId ? [...comments, ...replies].find((c) => c.id === body.parentId) : undefined
    const top = parent?.parentId ?? parent?.id
    const created = comment(`c-${crypto.randomUUID()}`, aigerim, body.content, 0, {
      [kind]: String(params.id),
      parentId: top ?? null,
      clientId: body.clientId ?? null,
    })
    if (top) {
      replies.push(created)
      const owner = comments.find((c) => c.id === top)
      if (owner) owner.repliesCount += 1
    } else comments.push(created)
    return HttpResponse.json(created, { status: 201 })
  })

const list = (path: string) =>
  http.get(`${root}/${path}/:id/comments`, ({ request }) => {
    const url = new URL(request.url)
    return HttpResponse.json(page(sorted(url.searchParams.get('sort') === 'popular' ? 'popular' : 'recent'), url))
  })

// PUT likes, DELETE removes the like; both are idempotent and answer with the new state
const like = http.all(`${root}/comment/:id/like`, ({ params, request }) => {
  const liked = request.method === 'PUT'
  const found = [...comments, ...replies].find((c) => c.id === params.id)
  if (!found) return HttpResponse.json({ message: 'Comment not found' }, { status: 404 })
  if (found.likedByMe !== liked) {
    found.likedByMe = liked
    found.likesCount += liked ? 1 : -1
  }
  return HttpResponse.json({ commentId: found.id, liked, likesCount: found.likesCount })
})

const edit = http.patch(`${root}/comment/:id`, async ({ params, request }) => {
  const found = [...comments, ...replies].find((c) => c.id === params.id)
  if (!found) return HttpResponse.json({ message: 'Comment not found' }, { status: 404 })
  const { content } = (await request.json()) as { content: string }
  found.content = content
  found.updatedAt = new Date().toISOString()
  return HttpResponse.json(found)
})

const remove = http.delete(`${root}/comment/:id`, ({ params }) => {
  const id = String(params.id)
  const drop = (list: CommentResponse[], keep: (c: CommentResponse) => boolean) => {
    const kept = list.filter(keep)
    list.splice(0, list.length, ...kept)
  }
  const reply = replies.find((r) => r.id === id)
  const owner = comments.find((c) => c.id === reply?.parentId)
  if (owner) owner.repliesCount -= 1
  // A comment goes with its replies
  drop(comments, (c) => c.id !== id)
  drop(replies, (r) => r.id !== id && r.parentId !== id)
  return new HttpResponse(null, { status: 204 })
})

export const commentsHandlers = [
  list('post'),
  list('route'),
  create('postId'),
  create('routeId'),
  http.get(`${root}/comment/:id/replies`, ({ params, request }) =>
    HttpResponse.json(page(replies.filter((r) => r.parentId === params.id), new URL(request.url))),
  ),
  like,
  edit,
  remove,
]
