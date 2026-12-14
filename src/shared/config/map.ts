import { env } from "./env"

// Without a key the real map cannot load
export const hasMapKey = Boolean(env.mapTilerKey)
export const MAP_STYLE_URL = `https://api.maptiler.com/maps/streets-v2/style.json?key=${env.mapTilerKey}`
