import { useState } from "react";
import { useTranslation } from "react-i18next";
import { User } from "lucide-react";

export type AvatarSize = 24 | 32 | 40 | 56 | 80 | 112
export type AvatarStatus = "online" | "offline"
export type AvatarProps = {
    src?: string
    // Name, also used for initials fallback; pass already translated text
    alt: string
    size?: AvatarSize
    status?: AvatarStatus
    className?: string
}

const palette = [
    "bg-primary text-on-primary",
    "bg-active-bg text-active-ink",
    "bg-surface-soft text-ink",
]

function hash(value: string): number {
    let h = 0
    for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0
    return h
}

function initialsOf(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean)
    return words.slice(0, 2).map((w) => w[0]).join("").toUpperCase()
}

export function Avatar({ src, alt, size = 40, status, className = "" }: AvatarProps) {
    const { t } = useTranslation("common")
    const [failed, setFailed] = useState(false)
    const showImage = Boolean(src) && !failed
    const initials = initialsOf(alt)
    const label = status ? `${alt}, ${t(status === "online" ? "ui.online" : "ui.offline")}` : alt
    const dot = Math.max(8, Math.round(size * 0.26))

    return (
        <span
            role={"img"}
            aria-label={label}
            className={`relative inline-flex shrink-0 ${className}`}
            style={{ width: size, height: size }}
        >
            <span
                className={`flex size-full items-center justify-center font-semibold overflow-hidden rounded-pill ` +
                    (showImage ? "bg-surface-soft" : initials ? palette[hash(alt) % palette.length] : "bg-surface-soft text-ink-muted")}
                style={{ fontSize: size * 0.38 }}
            >
                {showImage
                    ? <img src={src} alt={""} onError={() => setFailed(true)} className={"size-full object-cover"} />
                    : initials
                        ? <span aria-hidden>{initials}</span>
                        : <User aria-hidden size={Math.round(size * 0.58)} />}
            </span>
            {status && (
                <span
                    aria-hidden
                    className={`absolute -bottom-px -right-px rounded-pill ring-2 ring-card ` +
                        (status === "online" ? "bg-success" : "border-2 border-ink-muted bg-card")}
                    style={{ width: dot, height: dot }}
                />
            )}
        </span>
    )
}
