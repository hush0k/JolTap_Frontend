import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";

export type SectionHeaderProps = {
    // Already translated title
    title: string
    // Already translated subtitle
    subtitle?: string
    // Ready "See all" action: a button with onAll, a link with href
    onAll?: () => void
    href?: string
    // Generic right slot, replaces the "See all" action
    action?: ReactNode
    className?: string
}

const seeAll = "inline-flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-pill pl-3 pr-2 text-button text-active-ink " +
    "transition-colors hover:bg-surface-soft motion-reduce:transition-none " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"

export function SectionHeader({ title, subtitle, onAll, href, action, className = "" }: SectionHeaderProps) {
    const { t } = useTranslation("common")
    const label = t("ui.seeAllOf", { title })
    const content = <>{t("ui.seeAll")}<ArrowRight aria-hidden size={18} /></>

    return (
        <div className={`flex min-h-11 items-center justify-between gap-3 ${className}`}>
            <div className={"min-w-0"}>
                <h2 className={"text-card-title text-ink md:text-heading-lg"}>{title}</h2>
                {subtitle && <p className={"mt-0.5 text-badge text-ink-muted"}>{subtitle}</p>}
            </div>
            {action ?? (href
                ? <a href={href} aria-label={label} className={seeAll}>{content}</a>
                : onAll && <button type={"button"} onClick={onAll} aria-label={label} className={seeAll}>{content}</button>)}
        </div>
    )
}
