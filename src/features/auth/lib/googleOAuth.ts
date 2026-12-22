// Google sign-in without Google's own button: our button opens a popup on Google's OpenID Connect
// page (response_type=id_token); Google sends the ID token back to CALLBACK_PATH in the URL fragment,
// that page hands it to this window with postMessage.

export const GOOGLE_CALLBACK_PATH = "/auth/google/callback"
const MESSAGE_TYPE = "joltap:google-id-token"
const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"

export type GoogleSignInErrorKind = "popupBlocked" | "cancelled" | "failed"

export class GoogleSignInError extends Error {
    readonly kind: GoogleSignInErrorKind

    constructor(kind: GoogleSignInErrorKind) {
        super(kind)
        this.name = "GoogleSignInError"
        this.kind = kind
    }
}

type CallbackMessage = { type: typeof MESSAGE_TYPE; idToken: string | null; state: string | null; error: string | null }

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

// Reads what Google put into the URL fragment of the callback page
export function parseCallbackHash(hash: string): Pick<CallbackMessage, "idToken" | "state" | "error"> {
    const params = new URLSearchParams(hash.replace(/^#/, ""))
    return { idToken: params.get("id_token"), state: params.get("state"), error: params.get("error") }
}

// Callback page: pass the result to the window that opened the popup and close the popup
export function reportGoogleResult(hash: string): boolean {
    if (!window.opener) return false
    const message: CallbackMessage = { type: MESSAGE_TYPE, ...parseCallbackHash(hash) }
    window.opener.postMessage(message, window.location.origin)
    window.close()
    return true
}

// Must be called straight from the click handler, otherwise the browser blocks the popup.
// Resolves with the Google ID token.
export function signInWithGoogle(clientId: string, language: string): Promise<string> {
    const state = randomToken()
    const nonce = randomToken()
    const url = new URL(AUTH_URL)
    url.search = new URLSearchParams({
        client_id: clientId,
        redirect_uri: window.location.origin + GOOGLE_CALLBACK_PATH,
        response_type: "id_token",
        scope: "openid email profile",
        nonce,
        state,
        prompt: "select_account",
        hl: language,
    }).toString()

    const width = 500
    const height = 650
    const left = Math.round(window.screenX + (window.outerWidth - width) / 2)
    const top = Math.round(window.screenY + (window.outerHeight - height) / 2)
    const popup = window.open(url.toString(), "joltap-google", `popup,width=${width},height=${height},left=${left},top=${top}`)
    if (!popup) return Promise.reject(new GoogleSignInError("popupBlocked"))

    return new Promise<string>((resolve, reject) => {
        const finish = (done: () => void) => {
            window.removeEventListener("message", onMessage)
            window.clearInterval(watcher)
            done()
        }
        const onMessage = (event: MessageEvent<CallbackMessage>) => {
            // Only our own callback page, only from the popup we opened
            if (event.origin !== window.location.origin || event.source !== popup) return
            if (event.data?.type !== MESSAGE_TYPE) return
            const { idToken, state: returned, error } = event.data
            if (error === "access_denied") return finish(() => reject(new GoogleSignInError("cancelled")))
            if (!idToken || error || returned !== state || nonceOf(idToken) !== nonce) {
                return finish(() => reject(new GoogleSignInError("failed")))
            }
            finish(() => resolve(idToken))
        }
        // The user closed the popup without choosing an account
        const watcher = window.setInterval(() => {
            if (popup.closed) finish(() => reject(new GoogleSignInError("cancelled")))
        }, 500)
        window.addEventListener("message", onMessage)
    })
}
