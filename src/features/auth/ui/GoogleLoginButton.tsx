import { useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import { useLocation, useNavigate } from "react-router"
import { env } from "@/shared/config"
import { googleLogin } from "../api/googleLogin"
import { LoginError, type LoginErrorKind } from "../api/login"
import { loadGoogleIdentity } from "../lib/loadGoogleIdentity"
import { redirectTarget } from "../lib/redirectTarget"

type GoogleLoginButtonProps = {
    onErrorChange?: (error: LoginErrorKind | null) => void
}

// Google draws its own button inside the frame; our side only gets the ID token and trades it for ours
export function GoogleLoginButton({ onErrorChange }: GoogleLoginButtonProps) {
    const { i18n } = useTranslation()
    const navigate = useNavigate()
    const target = redirectTarget(useLocation().state)
    const holder = useRef<HTMLDivElement>(null)
    // Google calls back from outside React: keep the latest handlers in a ref
    const latest = useRef({ navigate, target, onErrorChange })
    useEffect(() => {
        latest.current = { navigate, target, onErrorChange }
    })

    const language = i18n.resolvedLanguage
    useEffect(() => {
        const node = holder.current
        if (!env.googleClientId || !node) return
        let cancelled = false
        loadGoogleIdentity()
            .then((google) => {
                if (cancelled) return
                google.accounts.id.initialize({
                    client_id: env.googleClientId,
                    callback: async ({ credential }) => {
                        if (!credential) return
                        try {
                            await googleLogin(credential)
                            latest.current.onErrorChange?.(null)
                            latest.current.navigate(latest.current.target, { replace: true })
                        } catch (err) {
                            latest.current.onErrorChange?.(err instanceof LoginError ? err.kind : "unknown")
                        }
                    },
                })
                // The button width is in pixels, Google allows 200..400
                const width = Math.min(400, Math.max(200, Math.round(node.clientWidth)))
                node.replaceChildren()
                google.accounts.id.renderButton(node, {
                    type: "standard",
                    theme: "outline",
                    size: "large",
                    text: "continue_with",
                    shape: "pill",
                    logo_alignment: "left",
                    width,
                    locale: language ?? "ru",
                })
            })
            .catch(() => latest.current.onErrorChange?.("network"))
        return () => {
            cancelled = true
        }
    }, [language])

    if (!env.googleClientId) return null
    return <div ref={holder} className="flex min-h-11 w-full justify-center" />
}
