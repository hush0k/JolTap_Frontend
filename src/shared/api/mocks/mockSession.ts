import { tokenStorage } from "../tokenStorage"

const base64Url = (value: object) => btoa(JSON.stringify(value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")

// Signs a user in without a backend: stores an unsigned access token whose subject
// is the user id. The backend has no GET /users/me, so the id comes from this token.
export function setMockSession(userId: string): void {
    const accessToken = `${base64Url({ alg: "none" })}.${base64Url({ sub: userId })}.mock`
    tokenStorage.set({ accessToken, refreshToken: "mock" })
}
