import { apiClient, tokenStorage, type TokenResponse } from "@/shared/api"
import { toLoginError } from "./login"

// POST /api/v1/auth/google: the backend checks the Google ID token and answers with our own tokens
export async function googleLogin(idToken: string): Promise<void> {
    try {
        const { data } = await apiClient.post<TokenResponse>("/auth/google", { idToken })
        tokenStorage.set(data)
    } catch (error) {
        throw toLoginError(error)
    }
}
