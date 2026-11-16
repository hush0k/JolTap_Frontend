import type { HTMLAttributes } from "react";
import { useTranslation } from "react-i18next";

export type RankLevel = 1 | 2 | 3 | 4 | 5
export type RankChipSize = "xs" | "sm" | "md"
export type RankChipProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
    level: RankLevel
    // Already translated rank name, optional
    label?: string
    size?: RankChipSize
}

const sizes: Record<RankChipSize, string> = {
    xs: "h-[18px] gap-1 pl-1.5 pr-2",
    sm: "h-5 gap-1.5 pl-2 pr-2.5",
    md: "h-8 gap-2 pl-3 pr-3.5",
}

const levels: Record<RankLevel, string> = {
    1: "bg-surface-soft text-ink",
    2: "border border-hairline bg-card text-ink",
    3: "border border-primary bg-active-bg text-active-ink",
    4: "bg-primary text-on-primary",
    5: "bg-ink text-canvas",
}

export function RankChip({ level, label, size = "md", className = "", ...props }: RankChipProps) {
    const { t } = useTranslation("common")
    return (
        <span
            {...props}
            className={`inline-flex items-center rounded-pill text-badge ${sizes[size]} ${levels[level]} ${className}`}
        >
            <span aria-hidden className={"flex gap-[3px]"}>
                {[1, 2, 3, 4, 5].map((i) => (
                    <span key={i} className={`size-1.5 rounded-pill bg-current ${i <= level ? "" : "opacity-30"}`} />
                ))}
            </span>
            {label && <span>{label}</span>}
            <span className={"font-mono text-counter"}>{t("ui.rankLevel", { level })}</span>
        </span>
    )
}
