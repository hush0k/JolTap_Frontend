import type { HTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

export type TagTone = "neutral" | "nature" | "mint" | "food" | "beach" | "mountains" | "city" | "active" | "line" | "danger" | "ok" | "mono"
export type TagProps = HTMLAttributes<HTMLSpanElement> & {
    tone?: TagTone
    icon?: LucideIcon
}

const tones: Record<TagTone, string> = {
    neutral: "bg-surface-soft text-ink",
    nature: "bg-forest-100 text-forest-700",
    mint: "bg-forest-100 text-forest-700",
    food: "bg-burgundy-100 text-burgundy-500",
    beach: "bg-mustard-100 text-ink",
    mountains: "bg-sand-100 text-ink",
    city: "bg-indigo-100 text-indigo-800",
    active: "bg-active-bg text-active-ink",
    line: "border border-hairline bg-transparent text-ink",
    danger: "bg-danger-surface text-danger",
    ok: "bg-active-bg text-success",
    mono: "bg-surface-soft font-mono text-ink",
}

// Static label: 28px, radius 8, not interactive
export function Tag({ tone = "neutral", icon: Icon, className = "", children, ...props }: TagProps) {
    return (
        <span
            {...props}
            className={`inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-badge ${tones[tone]} ${className}`}
        >
            {Icon && <Icon aria-hidden size={14} />}
            {children}
        </span>
    )
}
