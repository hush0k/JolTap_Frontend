import { http, HttpResponse } from "msw"
import { env } from "@/shared/config"

export const createPostHandlers = [
    http.post(`${env.apiRootUrl}/post`, () => HttpResponse.json({ id: crypto.randomUUID() })),
    http.patch(`${env.apiRootUrl}/post/:postId`, () => new HttpResponse(null, { status: 204 })),
    http.put(`${env.apiRootUrl}/post/:postId/publish`, () => new HttpResponse(null, { status: 204 })),
    http.post(`${env.apiRootUrl}/post/:postId/images`, () => HttpResponse.json([])),
]
