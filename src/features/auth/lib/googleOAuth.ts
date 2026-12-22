// Google sign-in without Google's own button: our button sends the browser to Google's OpenID Connect
// page (response_type=id_token) and Google brings it back to GOOGLE_CALLBACK_PATH with the ID token in
// the URL fragment. No popup, so no popup blockers; state and nonce live in sessionStorage meanwhile.

export const GOOGLE_CALLBACK_PATH = "/auth/google/callback"
const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
const STORAGE_KEY = "jt.google-signin"

export type GoogleSignInErrorKind = "cancelled" | "failed"

export class GoogleSignInError extends Error {
    readonly kind: GoogleSignInErrorKind

    constructor(kind: GoogleSignInErrorKind) {
        super(kind)
        this.name = "GoogleSignInError"
        this.kind = kind
    }
}

type Pending = { state: string; nonce: string; returnTo: string }

function randomToken(): string {
    const bytes = crypto.getRandomValues(new Uint8Array(16))
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

// The "nonce" claim of the ID token (the signature itself is checked by the backend)
function nonceOf(idToken: string): string | null {
    try {
        const payload = idToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
        return (JSON.parse(atob(payload)) as { nonce?: string }).nonce ?? null
    } catch {
        return null
    }
}

function parsePending(raw: string | null): Pending | null {
    try {
        return raw ? (JSON.parse(raw) as Pending) : null
    } catch {
        return null
    }
}

// Leaves the site for Google; returnTo is the page to come back to after signing in
export function startGoogleSignIn(clientId: string, language: string, returnTo: string): void {
    const pending: Pending = { state: randomToken(), nonce: randomToken(), returnTo }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pending))
    const url = new URL(AUTH_URL)
    url.search = new URLSearchParams({
        client_id: clientId,
        redirect_uri: window.location.origin + GOOGLE_CALLBACK_PATH,
        response_type: "id_token",
        scope: "openid email profile",
        nonce: pending.nonce,
        state: pending.state,
        prompt: "select_account",
        hl: language,
    }).toString()
    window.location.assign(url.toString())
}

// Callback page: checks what Google brought back against what we sent. Returns the ID token and the page to open.
export function readGoogleResult(hash: string): { idToken: string; returnTo: string } {
    const params = new URLSearchParams(hash.replace(/^#/, ""))
    const raw = sessionStorage.getItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
    if (params.get("error") === "access_denied") throw new GoogleSignInError("cancelled")

    const pending = parsePending(raw)
    const idToken = params.get("id_token")
    if (!pending || !idToken || params.get("error") || params.get("state") !== pending.state || nonceOf(idToken) !== pending.nonce) {
        throw new GoogleSignInError("failed")
    }
    return { idToken, returnTo: pending.returnTo }
}
