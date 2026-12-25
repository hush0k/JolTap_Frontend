// Where tokens live:
// - access token: in memory only, so it never sits in storage and disappears with the tab.
// - refresh token: in localStorage, so the login survives page reloads and browser restarts.
//   It is readable by any script on the page; an httpOnly cookie from the backend would be safer.
const REFRESH_KEY = "jt.refresh"

let accessToken: string | null = null

function readRefresh(): string | null {
    try {
        return localStorage.getItem(REFRESH_KEY)
    } catch {
        return null
    }
}

const clearListeners = new Set<() => void>()

// Runs on every end of a session (logout, expiry, account deletion)
export function onSessionCleared(listener: () => void): void {
    clearListeners.add(listener)
}

export const tokenStorage = {
    getAccess: () => accessToken,
    getRefresh: readRefresh,

    set(tokens: { accessToken: string; refreshToken: string }) {
        accessToken = tokens.accessToken
        try {
            localStorage.setItem(REFRESH_KEY, tokens.refreshToken)
        } catch {
            // Storage is unavailable (private mode): the login lasts until the page is reloaded
        }
    },

    clear() {
        accessToken = null
        try {
            localStorage.removeItem(REFRESH_KEY)
        } catch {
            // nothing to do
        }
        clearListeners.forEach((listener) => listener())
    },

    hasSession: () => accessToken !== null || readRefresh() !== null,
}
