import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { useLocation, useNavigate } from "react-router"
import { env } from "@/shared/config"
import { googleLogin } from "../api/googleLogin"
import { LoginError, type LoginErrorKind } from "../api/login"
import { loadGoogleIdentity } from "../lib/loadGoogleIdentity"
import { redirectTarget } from "../lib/redirectTarget"

const GOOGLE_BUTTON_HEIGHT = 40

type GoogleLoginButtonProps = {
    onErrorChange?: (error: LoginErrorKind | null) => void
}

// Our own button is what the user sees. Google's real (invisible) button lies on top of it, so a click
// goes to Google; our side only gets the ID token and trades it for ours
export function GoogleLoginButton({ onErrorChange }: GoogleLoginButtonProps) {
    const { t, i18n } = useTranslation('auth')
    const navigate = useNavigate()
    const target = redirectTarget(useLocation().state)
    const wrapper = useRef<HTMLDivElement>(null)
    const holder = useRef<HTMLDivElement>(null)
    const [ready, setReady] = useState(false)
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
        let observer: ResizeObserver | undefined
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
                // Google's button is 200..400px wide and 40px high; it is stretched over our button below
                const box = wrapper.current
                const width = Math.min(400, Math.max(200, Math.round(box?.clientWidth ?? 300)))
                node.replaceChildren()
                node.style.width = `${width}px`
                node.style.height = `${GOOGLE_BUTTON_HEIGHT}px`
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
                const stretch = () => {
                    if (!box) return
                    const x = box.clientWidth / width
                    const y = box.clientHeight / GOOGLE_BUTTON_HEIGHT
                    node.style.transform = `translate(-50%, -50%) scale(${x}, ${y})`
                }
                stretch()
                observer = new ResizeObserver(stretch)
                if (box) observer.observe(box)
                setReady(true)
            })
            .catch(() => latest.current.onErrorChange?.("network"))
        return () => {
            cancelled = true
            observer?.disconnect()
        }
    }, [language])

    if (!env.googleClientId) return null
    // The visible part is ours (aria-hidden); the invisible Google button on top is the one that can be focused
    return (
        <div ref={wrapper} className="group relative h-12 w-full">
            <span
                aria-hidden
                className={`pointer-events-none flex h-full w-full items-center justify-center gap-3 rounded-field border border-border-strong bg-card text-button text-ink transition group-hover:bg-grey-50 group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-focus-ring motion-reduce:transition-none ${ready ? "" : "opacity-60"}`}
            >
                <img src="/google-g.svg" alt="" className="size-5" />
                {t("googleContinue")}
            </span>
            <div ref={holder} className="absolute left-1/2 top-1/2 cursor-pointer overflow-hidden opacity-0" />
        </div>
    )
}
