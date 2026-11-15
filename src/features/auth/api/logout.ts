import { apiClient, tokenStorage } from "@/shared/api";

export async function logout(): Promise<void> {
    const refreshToken = tokenStorage.getRefresh()
    // Локально выходим в любом случае, даже если бэкенд недоступен
    tokenStorage.clear()
    if (!refreshToken) return

    try {
        await apiClient.post("/auth/logout", { refreshToken })
    } catch {
        // Токен на сервере истечёт сам
    }
}
