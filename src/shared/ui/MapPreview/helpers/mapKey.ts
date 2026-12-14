const KEY = import.meta.env.VITE_MAPTILER_KEY?.trim()

// Without a key the real map cannot load, so the schematic one is shown
export const hasMapKey = Boolean(KEY)
export const MAP_STYLE_URL = `https://api.maptiler.com/maps/streets-v2/style.json?key=${KEY}`
