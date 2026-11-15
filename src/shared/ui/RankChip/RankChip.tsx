import type { HTMLAttributes } from "react";

export type RankChipProps = HTMLAttributes<HTMLSpanElement>

export function RankChip({ className = "", ...props }: RankChipProps) {
    return (
        <span
            {...props}
            className={`inline-flex h-7 items-center gap-1 rounded-pill bg-active-bg px-3 text-tag text-active-ink ${className}`}
        />
    )
}
