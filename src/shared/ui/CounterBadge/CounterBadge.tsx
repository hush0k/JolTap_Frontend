import type { HTMLAttributes } from "react";

export type CounterBadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
    count?: number
    max?: number
    // Small 12px dot without a number
    dot?: boolean
    tone?: "default" | "error"
}

export function CounterBadge({ count = 0, max = 99, dot = false, tone = "default", className = "", ...props }: CounterBadgeProps) {
    if (!dot && count <= 0) return null
    const color = tone === "error" ? "bg-danger text-on-primary" : "bg-primary text-on-primary"
    if (dot) {
        return <span {...props} className={`inline-block size-3 rounded-pill ring-2 ring-card ${color} ${className}`} />
    }
    return (
        <span
            {...props}
            className={`inline-flex h-5 min-w-5 items-center justify-center rounded-pill px-1.5 text-counter ring-2 ring-card ${color} ${className}`}
        >
            {count > max ? `${max}+` : count}
        </span>
    )
}
