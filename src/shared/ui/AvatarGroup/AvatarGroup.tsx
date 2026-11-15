import { useTranslation } from "react-i18next";
import { Avatar, type AvatarProps } from "@/shared/ui/Avatar";

export type AvatarGroupProps = {
    avatars: Pick<AvatarProps, "src" | "alt">[]
    max?: number
    size?: AvatarProps["size"]
    className?: string
}

export function AvatarGroup({ avatars, max = 4, size = "sm", className = "" }: AvatarGroupProps) {
    const { t } = useTranslation("common")
    const shown = avatars.slice(0, max)
    const rest = avatars.length - shown.length

    return (
        <div className={`flex items-center ${className}`}>
            {shown.map((a, i) => (
                <Avatar key={i} {...a} size={size} className={`${i > 0 ? "-ml-2" : ""} ring-2 ring-card`} />
            ))}
            {rest > 0 && (
                <span className={"-ml-2 inline-flex h-8 min-w-8 items-center justify-center rounded-pill bg-surface-soft px-2 text-caption text-ink ring-2 ring-card"}>
                    {t("ui.more", { count: rest })}
                </span>
            )}
        </div>
    )
}
