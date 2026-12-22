import { useTranslation } from "react-i18next"
import { useLocation } from "react-router"
import { env } from "@/shared/config"
import { startGoogleSignIn } from "../lib/googleOAuth"
import { redirectTarget } from "../lib/redirectTarget"

// Our own button: it takes the visitor to Google; the callback page finishes the sign-in
export function GoogleLoginButton() {
    const { t, i18n } = useTranslation("auth")
    const target = redirectTarget(useLocation().state)

    if (!env.googleClientId) return null

    return (
        <button
            type="button"
            onClick={() => startGoogleSignIn(env.googleClientId, i18n.resolvedLanguage ?? "ru", target)}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-field border border-border-strong bg-card text-button text-ink transition hover:bg-grey-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
        >
            <img src="/google-g.svg" alt="" aria-hidden className="size-5" />
            {t("googleContinue")}
        </button>
    )
}
