import { http, HttpResponse } from "msw"
import { env } from "@/shared/config"

const base = `${env.apiRootUrl}/routes`

const places = [
  { id: "p1", place_name: "Almaty, Kazakhstan", center: [76.945, 43.238] },
  { id: "p2", place_name: "Charyn Canyon, Kazakhstan", center: [79.07, 43.35] },
  { id: "p3", place_name: "Kolsai Lakes, Kazakhstan", center: [78.33, 42.99] },
]

export const createRouteHandlers = [
  http.post(base, () => HttpResponse.json({ id: crypto.randomUUID() })),
  http.patch(`${base}/:routeId`, () => new HttpResponse(null, { status: 204 })),
  http.put(`${base}/:routeId/publish`, () => new HttpResponse(null, { status: 204 })),
  http.post(`${base}/:routeId/:part`, () => HttpResponse.json({ id: crypto.randomUUID() })),
  // Place search: any query returns the fixtures; reverse lookup (lng,lat) returns the first one
  http.get("https://api.maptiler.com/geocoding/:query", () => HttpResponse.json({ features: places })),
]
