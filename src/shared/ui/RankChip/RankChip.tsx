import type { HTMLAttributes } from "react";
import { useTranslation } from "react-i18next";

export type RankLevel = 1 | 2 | 3 | 4 | 5
export type RankChipProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
    level: RankLevel
    // Already translated rank name, optional
    label?: string
}

const levels: Record<RankLevel, string> = {
    1: "bg-surface-soft text-ink",
    2: "border border-hairline bg-card text-ink",
    3: "border border-primary bg-active-bg text-active-ink",
    4: "bg-primary text-on-primary",
    5: "bg-ink text-canvas",
}

export function RankChip({ level, label, className = "", ...props }: RankChipProps) {
    const { t } = useTranslation("common")
    return (
        <span
            {...props}
            className={`inline-flex h-8 items-center gap-2 rounded-pill pl-3 pr-3.5 text-badge ${levels[level]} ${className}`}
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
