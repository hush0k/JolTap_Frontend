import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, type AvatarProps } from "@/shared/ui/Avatar";

export type AvatarGroupProps = {
    avatars: Pick<AvatarProps, "src" | "alt">[]
    max?: number
    // Dense variant: 32px avatars, overlap 8px (default 40px, overlap 12px)
    dense?: boolean
    className?: string
}

export function AvatarGroup({ avatars, max = 4, dense = false, className = "" }: AvatarGroupProps) {
    const { t } = useTranslation("common")
    const [expanded, setExpanded] = useState(false)
    const shown = expanded ? avatars : avatars.slice(0, max)
    const rest = avatars.length - Math.min(max, avatars.length)
    const overlap = dense ? "-ml-2" : "-ml-3"

    return (
        <div className={`flex items-center ${className}`}>
            {shown.map((a, i) => (
                <Avatar key={i} {...a} size={dense ? 32 : 40} className={`${i > 0 ? overlap : ""} ring-2 ring-card`} />
            ))}
            {rest > 0 && (
                <button
                    type={"button"}
                    aria-expanded={expanded}
                    aria-label={expanded ? undefined : t("ui.more", { count: rest })}
                    onClick={() => setExpanded((v) => !v)}
                    className={`${overlap} inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-pill bg-surface-soft px-2 ` +
                        `text-body-sm font-semibold text-ink ring-2 ring-card transition-colors hover:bg-active-bg motion-reduce:transition-none ` +
                        `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring`}
                >
                    {expanded ? t("ui.collapse") : t("ui.moreCount", { count: rest })}
                </button>
            )}
        </div>
    )
}
