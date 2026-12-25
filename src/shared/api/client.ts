import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { env } from "@/shared/config";
import { reportNetworkFailure } from "../lib/useOnline";
import { tokenStorage } from "./tokenStorage";
import type { TokenResponse } from "./types";

export const apiClient = axios.create({
    baseURL: env.apiUrl,
    timeout: 15_000,
    headers: { "Content-Type": "application/json" },
    // Cookie на чужие домены не отправляем; токен идёт только в заголовке Authorization
    withCredentials: false,
})

// Запросы, которым не нужен (и не должен уходить) access-токен
const PUBLIC_PATHS = ["/auth/login", "/auth/register", "/auth/refresh"]
const isPublic = (url = "") => PUBLIC_PATHS.some((path) => url.endsWith(path))

apiClient.interceptors.request.use(async (config) => {
    // After a reload the access token is empty: refresh it first instead of sending a request that is sure to get 401
    const token = isPublic(config.url) ? null : await ensureAccessToken()
    if (token && !isPublic(config.url)) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Сессия закончилась: refresh-токена нет или бэкенд его отклонил. Что делать дальше
// (например, уйти на страницу входа), решает приложение: слой shared про роутер не знает.
let sessionExpiredListener: (() => void) | null = null

export function onSessionExpired(listener: (() => void) | null): void {
    sessionExpiredListener = listener
}

function expireSession(): void {
    tokenStorage.clear()
    sessionExpiredListener?.()
}

// Обновление access-токена. Если сразу несколько запросов получили 401,
// refresh уходит один раз, остальные ждут его результата.
let refreshing: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
    const refreshToken = tokenStorage.getRefresh()
    if (!refreshToken) {
        expireSession()
        return null
    }

    try {
        const { data } = await apiClient.post<TokenResponse>("/auth/refresh", { refreshToken })
        tokenStorage.set(data)
        return data.accessToken
    } catch (error) {
        // Only a rejected token ends the session: offline or a server failure keeps it
        const status = axios.isAxiosError(error) ? error.response?.status : undefined
        if (status === 400 || status === 401 || status === 403) expireSession()
        return null
    }
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const config = error.config as RetriableConfig | undefined

        // Awaited so that the offline screen is up before the page shows its own error
        if (!error.response && !axios.isCancel(error)) await reportNetworkFailure()

        if (error.response?.status !== 401 || !config || isPublic(config.url)) {
            return Promise.reject(error)
        }
        // Новый токен тоже не подошёл: сессия недействительна
        if (config._retried) {
            expireSession()
            return Promise.reject(error)
        }

        config._retried = true
        refreshing ??= refreshAccessToken().finally(() => {
            refreshing = null
        })

        const token = await refreshing
        if (!token) return Promise.reject(error)

        config.headers.Authorization = `Bearer ${token}`
        return apiClient(config)
    },
)

// Access-токен живёт только в памяти: после перезагрузки страницы он пуст, а refresh есть.
// Тогда обновляем его тем же общим запросом, что и при 401.
export async function ensureAccessToken(): Promise<string | null> {
    const current = tokenStorage.getAccess()
    if (current) return current
    refreshing ??= refreshAccessToken().finally(() => {
        refreshing = null
    })
    return refreshing
}
