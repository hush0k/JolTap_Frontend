import { ensureAccessToken } from "./client"

// The user id is the "sub" claim of the access token. Only reads the payload, the signature is checked by the server.
export function getTokenSubject(token: string): string | null {
    const payload = token.split(".")[1]
    if (!payload) return null
    try {
        const { sub } = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { sub?: string }
        return sub ?? null
    } catch {
        return null
    }
}

// The backend has no GET /users/me
export async function getCurrentUserId(): Promise<string> {
    const token = await ensureAccessToken()
    const sub = token ? getTokenSubject(token) : null
    if (!sub) throw new Error("Not signed in")
    return sub
}
