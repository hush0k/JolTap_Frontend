import { http, HttpResponse, type JsonBodyType, type RequestHandler } from "msw"
import type { PageResponse } from "@/shared/api"
import { env } from "@/shared/config"
import {
  currentUser,
  friendRequests,
  friends,
  leaderboard,
  mateSuggestions,
  popularRoutes,
  posts,
  routes,
  searchResults,
  topTravelers,
  users,
} from "@/shared/api/mocks/mockData"

const base = env.apiUrl

// mockData.js is untyped, so values are cast once here
const json = (data: unknown, init?: ResponseInit) => HttpResponse.json(data as JsonBodyType, init)

function paged<T>(items: T[], request: Request): PageResponse<T> {
  const url = new URL(request.url)
  const page = Number(url.searchParams.get("page") ?? 0)
  const size = Number(url.searchParams.get("size") ?? 10)
  return {
    content: items.slice(page * size, page * size + size),
    page,
    size,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
  }
}

const byId = (items: unknown[], id: unknown) => items.find((item) => (item as { id: string }).id === id)

// Dev-only handlers backed by shared mockData.js. They are registered before the
// per-slice handlers, so the browser shows this data while slice tests keep their own fixtures.
export const devHandlers: RequestHandler[] = [
  http.get(`${base}/users/me`, () => json(currentUser)),
  http.get(`${base}/users/:id`, ({ params }) => {
    const user = byId(users, params.id)
    return user ? json(user) : json({ message: "User not found" }, { status: 404 })
  }),
  http.get(`${base}/posts`, ({ request }) => json(paged(posts, request))),
  http.get(`${base}/posts/:id`, ({ params }) => {
    const post = byId(posts, params.id)
    return post ? json(post) : json({ message: "Post not found" }, { status: 404 })
  }),
  http.get(`${base}/routes`, ({ request }) => json(paged(routes, request))),
  http.get(`${base}/routes/:id`, ({ params }) => {
    const route = byId(routes, params.id)
    return route ? json(route) : json({ message: "Route not found" }, { status: 404 })
  }),
  http.get("*/home/top-travelers", () => json(topTravelers)),
  http.get("*/home/mate-suggestions", () => json(mateSuggestions)),
  http.get("*/home/popular-routes", () => json(popularRoutes)),
  http.get(`${base}/rating`, ({ request }) => json(paged(leaderboard, request))),
  http.get(`${base}/friends`, ({ request }) => json(paged(friends, request))),
  http.get(`${base}/friends/requests`, () => json(friendRequests)),
  http.get(`${base}/search`, ({ request }) => {
    const q = (new URL(request.url).searchParams.get("q") ?? "").trim().toLowerCase()
    if (!q) return json(searchResults)
    const match = (s: unknown) => String(s ?? "").toLowerCase().includes(q)
    return json({
      users: (users as { username: string; displayName: string | null }[]).filter((u) => match(u.username) || match(u.displayName)),
      routes: (routes as { title: string }[]).filter((r) => match(r.title)),
      posts: (posts as { text: string | null }[]).filter((p) => match(p.text)),
    })
  }),
]
