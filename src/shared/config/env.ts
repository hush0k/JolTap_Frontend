const apiUrl = import.meta.env.VITE_API_URL ?? "/api/v1"
// Справочники (страны, города) живут без версии: /api/countries, /api/cities
const apiRootUrl = import.meta.env.VITE_API_ROOT_URL ?? "/api"

// В продакшене токены и пароли должны идти только по HTTPS.
// Относительный путь ("/api/v1") — тот же домен, что и сайт, значит тот же протокол.
if (import.meta.env.PROD && [apiUrl, apiRootUrl].some((url) => url.startsWith("http://"))) {
    throw new Error("VITE_API_URL and VITE_API_ROOT_URL must use https:// in production")
}

export const env = {
    apiUrl,
    apiRootUrl,
} as const
