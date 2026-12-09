import { http, HttpResponse } from "msw";
import { env } from "@/shared/config";

export const createPostHandlers = [
    http.post(`${env.apiRootUrl}/post`, () => HttpResponse.json({ id: crypto.randomUUID() })),
    http.post(`${env.apiRootUrl}/post/:postId/images`, () => HttpResponse.json([])),
]
