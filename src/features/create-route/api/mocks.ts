import { http, HttpResponse } from "msw"
import { env } from "@/shared/config"

const base = `${env.apiRootUrl}/routes`

export const createRouteHandlers = [
    http.post(base, () => HttpResponse.json({ id: crypto.randomUUID() })),
    http.post(`${base}/:routeId/:part`, () => HttpResponse.json({ id: crypto.randomUUID() })),
]
