import axios from "axios"
import { env } from "@/shared/config"

// MapTiler Geocoding. A separate client: the app client would add our access token to a foreign domain
const geocoder = axios.create({ baseURL: "https://api.maptiler.com/geocoding", timeout: 10_000 })

// countryCode: two-letter ISO code in upper case, when the geocoder tells it
export type Place = { id: string; name: string; lat: number; lng: number; countryCode?: string }

type GeocodingFeature = {
    id: string
    place_name: string
    center: [number, number]
    properties?: { country_code?: string; short_code?: string }
    context?: { id: string; short_code?: string }[]
}
type GeocodingResponse = { features: GeocodingFeature[] }

// The country of a result: its own code if it is a country, else the country in its context
function countryCodeOf(f: GeocodingFeature): string | undefined {
    const code = f.properties?.country_code
        ?? (f.id.startsWith("country") ? f.properties?.short_code : undefined)
        ?? f.context?.find((c) => c.id.startsWith("country"))?.short_code
    return code?.toUpperCase()
}

const toPlaces = (data: GeocodingResponse): Place[] =>
    data.features.map((f) => ({ id: f.id, name: f.place_name, lat: f.center[1], lng: f.center[0], countryCode: countryCodeOf(f) }))

const request = async (query: string, language: string, signal?: AbortSignal) =>
    toPlaces((await geocoder.get<GeocodingResponse>(`/${encodeURIComponent(query)}.json`, {
        params: { key: env.mapTilerKey, language, limit: 5 },
        signal,
    })).data)

export const searchPlaces = (query: string, language: string, signal?: AbortSignal) => request(query, language, signal)

// The nearest place name for a point picked on the map; null when nothing is found
export async function findPlaceName(lat: number, lng: number, language: string): Promise<string | null> {
    const places = await request(`${lng},${lat}`, language)
    return places[0]?.name ?? null
}
