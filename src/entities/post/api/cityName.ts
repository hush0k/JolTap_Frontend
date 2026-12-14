import { apiClient } from '@/shared/api'
import { env } from '@/shared/config'

const names = new Map<string, Promise<string | null>>()

// City name in the given language (GET /api/cities/{id}/translations/{language}); null when unknown.
// Cached per city and language: a feed page repeats the same cities.
export function getCityName(cityId: string, language: string): Promise<string | null> {
  const key = `${cityId}:${language}`
  let name = names.get(key)
  if (!name) {
    name = apiClient
      .get<{ name: string }>(`/cities/${encodeURIComponent(cityId)}/translations/${language}`, { baseURL: env.apiRootUrl })
      .then(({ data }) => data.name)
      .catch(() => {
        names.delete(key)
        return null
      })
    names.set(key, name)
  }
  return name
}
