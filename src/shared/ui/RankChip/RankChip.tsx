import type { HTMLAttributes } from "react";
import { RankEmblem, type RankLevel } from "../RankEmblem";

export type { RankLevel }
export type RankChipSize = "xs" | "sm" | "md"
export type RankChipProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
    level: RankLevel
    // Already translated rank name
    label?: string
    size?: RankChipSize
    // Amber tint used in the header profile link; overrides the level colors
    amber?: boolean
}

const sizes: Record<RankChipSize, string> = {
    xs: "h-4.5 gap-1 pr-2",
    sm: "h-5 gap-1.5 pr-2.5",
    md: "h-8 gap-2 pr-3.5",
}

// Left padding: tight next to the emblem, wider for the plain amber chip
const padding: Record<RankChipSize, { emblem: string; plain: string }> = {
    xs: { emblem: "pl-0.5", plain: "pl-1.5" },
    sm: { emblem: "pl-0.5", plain: "pl-2" },
    md: { emblem: "pl-1", plain: "pl-3" },
}

// Emblem height per chip size, px
const emblemSizes: Record<RankChipSize, number> = { xs: 14, sm: 16, md: 24 }

const levels: Record<RankLevel, string> = {
    1: "bg-surface-soft text-ink",
    2: "border border-hairline bg-card text-ink",
    3: "border border-primary bg-active-bg text-active-ink",
    4: "bg-primary text-on-primary",
    5: "bg-ink text-canvas",
    6: "bg-ink text-canvas",
}

export function RankChip({ level, label, size = "md", amber = false, className = "", ...props }: RankChipProps) {
    return (
        <span
            {...props}
            className={`inline-flex items-center rounded-xs text-badge ${sizes[size]} ${amber ? padding[size].plain : padding[size].emblem} ${amber ? "bg-rank-amber-bg text-rank-amber-ink" : levels[level]} ${className}`}
        >
            {!amber && <RankEmblem level={level} size={emblemSizes[size]} />}
            {label}
        </span>
    )
}
