import type { ReactNode } from "react";

export type SectionHeaderProps = {
    // Already translated title
    title: string
    // Right slot, e.g. a "see all" link
    action?: ReactNode
    className?: string
}

export function SectionHeader({ title, action, className = "" }: SectionHeaderProps) {
    return (
        <div className={`flex min-h-11 items-center justify-between gap-3 ${className}`}>
            <h2 className={"text-section-title text-ink"}>{title}</h2>
            {action}
        </div>
    )
}
