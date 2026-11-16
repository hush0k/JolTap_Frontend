import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

export type SkeletonVariant = "line" | "image" | "circle"
export type SkeletonProps = {
    // Tailwind size classes, e.g. "h-4 w-32"
    className?: string
    variant?: SkeletonVariant
}

const radius: Record<SkeletonVariant, string> = { line: "rounded-sm", image: "rounded-md", circle: "rounded-pill" }

// Single block: decorative, hidden from assistive tech. Wrap blocks in SkeletonGroup.
export function Skeleton({ className = "h-4 w-full", variant = "line" }: SkeletonProps) {
    return (
        <span
            aria-hidden
            className={`relative block overflow-hidden bg-surface-soft ${radius[variant]} ` +
                `after:absolute after:inset-0 after:animate-shimmer after:bg-linear-to-r after:from-transparent after:via-card after:to-transparent ` +
                `after:opacity-75 after:content-[''] motion-reduce:after:animate-none ${className}`}
        />
    )
}

// Loading container announced once to screen readers
export function SkeletonGroup({ children, className = "" }: { children: ReactNode; className?: string }) {
    const { t } = useTranslation("common")
    return (
        <div role={"status"} aria-busy={true} className={className}>
            <span className={"sr-only"}>{t("ui.loading")}</span>
            {children}
        </div>
    )
}
