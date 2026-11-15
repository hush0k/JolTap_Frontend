import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type EmptyStateProps = {
    icon?: LucideIcon
    // Already translated texts
    title: string
    text?: string
    // Action, e.g. a Button
    action?: ReactNode
    className?: string
}

export function EmptyState({ icon: Icon, title, text, action, className = "" }: EmptyStateProps) {
    return (
        <div className={`flex flex-col items-center gap-3 px-6 py-10 text-center ${className}`}>
            {Icon && (
                <span className={"flex size-16 items-center justify-center rounded-pill bg-active-bg text-active-ink"}>
                    <Icon aria-hidden size={28} />
                </span>
            )}
            <h3 className={"text-section-title text-ink"}>{title}</h3>
            {text && <p className={"max-w-[320px] text-body-sm text-ink-muted"}>{text}</p>}
            {action}
        </div>
    )
}
