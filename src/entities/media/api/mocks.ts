import { http, HttpResponse } from "msw";
import { env } from "@/shared/config";

// ASSUMPTION: same unverified contract as uploadImage
export const mediaHandlers = [
    http.post(`${env.apiUrl}/media/upload`, async () => {
        const id = crypto.randomUUID()
        return HttpResponse.json({ id, url: `https://picsum.photos/seed/${id}/800/600` })
    }),
]
