import type { HTMLAttributes } from "react";

export type TagTone = "neutral" | "nature" | "food" | "beach" | "mountains" | "city" | "active"
export type TagProps = HTMLAttributes<HTMLSpanElement> & {
    tone?: TagTone
    // Small badge variant: 22px, radius 6
    small?: boolean
}

const tones: Record<TagTone, string> = {
    neutral: "bg-surface-soft text-ink",
    nature: "bg-forest-100 text-forest-700",
    food: "bg-burgundy-100 text-burgundy-500",
    beach: "bg-mustard-100 text-ink",
    mountains: "bg-sand-100 text-ink",
    city: "bg-indigo-100 text-indigo-800",
    active: "bg-active-bg text-active-ink",
}

export function Tag({ tone = "neutral", small = false, className = "", ...props }: TagProps) {
    return (
        <span
            {...props}
            className={`inline-flex items-center gap-1 text-tag ${small ? "h-[22px] rounded-xs px-2" : "h-7 rounded-sm px-3"} ${tones[tone]} ${className}`}
        />
    )
}
