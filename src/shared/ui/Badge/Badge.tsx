import type { HTMLAttributes } from "react";

export type BadgeTone = "accent" | "neutral" | "active" | "like"
export type BadgeProps = HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }

const tones: Record<BadgeTone, string> = {
    accent: "bg-accent text-on-accent",
    neutral: "bg-surface-soft text-ink",
    active: "bg-active-bg text-active-ink",
    like: "bg-like-bg text-like",
}

// Small status badge 22px, radius 6, text 11.5px
export function Badge({ tone = "neutral", className = "", ...props }: BadgeProps) {
    return (
        <span
            {...props}
            className={`inline-flex h-[22px] items-center rounded-xs px-2 text-[11.5px] font-semibold ${tones[tone]} ${className}`}
        />
    )
}
