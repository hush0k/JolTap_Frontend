// maplibre-gl looks for its worker next to the chunk that imports it (new URL(..., import.meta.url)),
// but the production build does not emit that file and the host answers with index.html.
// Bundling the worker here puts it into assets/; call setWorkerUrl(MAP_WORKER_URL) before creating a map.
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url"
import { env } from "./env"

// Without a key the real map cannot load
export const hasMapKey = Boolean(env.mapTilerKey)
export const MAP_STYLE_URL = `https://api.maptiler.com/maps/streets-v2/style.json?key=${env.mapTilerKey}`
export const MAP_WORKER_URL: string = workerUrl
