import { ensureAccessToken } from "./client"

// The backend has no GET /users/me: the user id is the "sub" claim of the access token.
// Only reads the payload, the signature is checked by the server.
export async function getCurrentUserId(): Promise<string> {
    const token = await ensureAccessToken()
    const payload = token?.split(".")[1]
    if (!payload) throw new Error("Not signed in")
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    const { sub } = JSON.parse(json) as { sub?: string }
    if (!sub) throw new Error("Access token has no subject")
    return sub
}
