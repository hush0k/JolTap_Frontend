const apiUrl = import.meta.env.VITE_API_URL ?? "/api/v1"
// Справочники (страны, города) живут без версии: /api/countries, /api/cities
const apiRootUrl = import.meta.env.VITE_API_ROOT_URL ?? "/api"

// В продакшене токены и пароли должны идти только по HTTPS.
// Относительный путь ("/api/v1") — тот же домен, что и сайт, значит тот же протокол.
if (import.meta.env.PROD && [apiUrl, apiRootUrl].some((url) => url.startsWith("http://"))) {
    throw new Error("VITE_API_URL and VITE_API_ROOT_URL must use https:// in production")
}

export const env = {
    // MapTiler key for maps and place search; empty means the real map is unavailable
    mapTilerKey: import.meta.env.VITE_MAPTILER_KEY?.trim() ?? "",
    // OAuth client id of the web app for Google sign-in; empty hides the button
    googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? "",
    apiUrl,
    apiRootUrl,
    // true: requests are served by MSW mocks instead of the real backend.
    // Always false in production builds, even if VITE_USE_MOCKS leaks in.
    useMocks: !import.meta.env.PROD && import.meta.env.VITE_USE_MOCKS === "true",
} as const
