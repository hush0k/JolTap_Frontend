import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useLocation, useNavigate } from "react-router"
import { env } from "@/shared/config"
import { googleLogin } from "../api/googleLogin"
import { LoginError, type LoginErrorKind } from "../api/login"
import { GoogleSignInError, signInWithGoogle } from "../lib/googleOAuth"
import { redirectTarget } from "../lib/redirectTarget"

type GoogleLoginButtonProps = {
    onErrorChange?: (error: LoginErrorKind | null) => void
}

// Our own button: it opens Google's sign-in popup, gets an ID token and trades it for our tokens
export function GoogleLoginButton({ onErrorChange }: GoogleLoginButtonProps) {
    const { t, i18n } = useTranslation("auth")
    const navigate = useNavigate()
    const target = redirectTarget(useLocation().state)
    const [busy, setBusy] = useState(false)

    if (!env.googleClientId) return null

    const handleClick = () => {
        if (busy) return
        onErrorChange?.(null)
        setBusy(true)
        // signInWithGoogle opens the popup synchronously, inside the click
        signInWithGoogle(env.googleClientId, i18n.resolvedLanguage ?? "ru")
            .then(googleLogin)
            .then(() => navigate(target, { replace: true }))
            .catch((error: unknown) => {
                if (error instanceof GoogleSignInError && error.kind === "cancelled") return
                if (error instanceof LoginError && error.kind === "network") return onErrorChange?.("network")
                onErrorChange?.(error instanceof GoogleSignInError && error.kind === "popupBlocked" ? "popupBlocked" : "google")
            })
            .finally(() => setBusy(false))
    }

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-busy={busy}
            disabled={busy}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-field border border-border-strong bg-card text-button text-ink transition hover:bg-grey-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
        >
            <img src="/google-g.svg" alt="" aria-hidden className="size-5" />
            {t("googleContinue")}
        </button>
    )
}
