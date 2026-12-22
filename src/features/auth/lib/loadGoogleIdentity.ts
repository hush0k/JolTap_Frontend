type GoogleCredentialResponse = { credential?: string }

type GoogleIdentity = {
    accounts: {
        id: {
            initialize: (config: { client_id: string; callback: (response: GoogleCredentialResponse) => void }) => void
            renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void
        }
    }
}

declare global {
    interface Window {
        google?: GoogleIdentity
    }
}

const SCRIPT_URL = "https://accounts.google.com/gsi/client"
let loading: Promise<GoogleIdentity> | null = null

// Google Identity Services, loaded once and only on the page that needs it
export function loadGoogleIdentity(): Promise<GoogleIdentity> {
    loading ??= new Promise<GoogleIdentity>((resolve, reject) => {
        const script = document.createElement("script")
        script.src = SCRIPT_URL
        script.async = true
        script.onload = () => (window.google ? resolve(window.google) : reject(new Error("Google script is empty")))
        script.onerror = () => {
            loading = null
            script.remove()
            reject(new Error("Google script failed to load"))
        }
        document.head.appendChild(script)
    })
    return loading
}
