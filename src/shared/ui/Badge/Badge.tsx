import type { HTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

export type BadgeTone = "ok" | "idle" | "line" | "bad"
export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
    tone?: BadgeTone
    icon?: LucideIcon
}

const tones: Record<BadgeTone, string> = {
    ok: "bg-active-bg text-success",
    idle: "bg-surface-soft text-ink-muted",
    line: "border border-hairline bg-transparent text-ink",
    bad: "bg-danger-surface text-danger",
}

// Status pill: 28px, leading icon 16px
export function Badge({ tone = "idle", icon: Icon, className = "", children, ...props }: BadgeProps) {
    return (
        <span
            {...props}
            className={`inline-flex h-7 items-center gap-1.5 rounded-pill pl-2 pr-3 text-badge ${tones[tone]} ${className}`}
        >
            {Icon && <Icon aria-hidden size={16} />}
            {children}
        </span>
    )
}
