import { useState } from "react";
import { User } from "lucide-react";

export type AvatarSize = "sm" | "md" | "lg" | "xl"
export type AvatarProps = {
    src?: string
    // Alt text, also used for initials fallback; pass already translated text
    alt: string
    size?: AvatarSize
    className?: string
}

const sizes: Record<AvatarSize, string> = { sm: "size-8", md: "size-10", lg: "size-14", xl: "size-24" }
const iconSizes: Record<AvatarSize, number> = { sm: 16, md: 20, lg: 28, xl: 44 }

export function Avatar({ src, alt, size = "md", className = "" }: AvatarProps) {
    const [failed, setFailed] = useState(false)
    const base = `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-pill bg-active-bg text-active-ink ${sizes[size]} ${className}`

    if (src && !failed) {
        return (
            <span className={base}>
                <img src={src} alt={alt} onError={() => setFailed(true)} className={"size-full object-cover"} />
            </span>
        )
    }
    return (
        <span role={"img"} aria-label={alt} className={base}>
            <User aria-hidden size={iconSizes[size]} />
        </span>
    )
}
