import axios from "axios"
import { env } from "@/shared/config"

// MapTiler Geocoding. A separate client: the app client would add our access token to a foreign domain
const geocoder = axios.create({ baseURL: "https://api.maptiler.com/geocoding", timeout: 10_000 })

export type Place = { id: string; name: string; lat: number; lng: number }

type GeocodingResponse = { features: { id: string; place_name: string; center: [number, number] }[] }

const toPlaces = (data: GeocodingResponse): Place[] =>
    data.features.map((f) => ({ id: f.id, name: f.place_name, lat: f.center[1], lng: f.center[0] }))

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
