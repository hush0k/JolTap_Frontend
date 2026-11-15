import { type ReactNode, type KeyboardEvent, useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { IconButton } from "@/shared/ui/IconButton";

export type ModalVariant = "sheet" | "modal" | "drawer"
export type ModalProps = {
    open: boolean
    onClose: () => void
    // Already translated title
    title?: string
    // sheet: bottom sheet on mobile and centered modal from md; drawer: left panel 300px
    variant?: ModalVariant
    children: ReactNode
}

const panels: Record<ModalVariant, string> = {
    sheet: "mt-auto w-full rounded-t-md md:m-auto md:max-w-[480px] md:rounded-md",
    modal: "m-auto w-full max-w-[480px] rounded-md",
    drawer: "h-full w-[300px] max-w-full rounded-r-lg",
}

const focusable = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])"

export function Modal({ open, onClose, title, variant = "sheet", children }: ModalProps) {
    const { t } = useTranslation("common")
    const titleId = useId()
    const panelRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!open) return
        const previous = document.activeElement as HTMLElement | null
        panelRef.current?.querySelector<HTMLElement>(focusable)?.focus()
        return () => previous?.focus()
    }, [open])

    if (!open) return null

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") { e.stopPropagation(); onClose(); return }
        if (e.key !== "Tab") return
        const nodes = panelRef.current?.querySelectorAll<HTMLElement>(focusable)
        if (!nodes?.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }

    return (
        <div className={`fixed inset-0 z-50 flex ${variant === "drawer" ? "justify-start" : "flex-col"}`} onKeyDown={onKeyDown}>
            <div aria-hidden className={"absolute inset-0 bg-scrim"} onClick={onClose} />
            <div
                ref={panelRef}
                role={"dialog"}
                aria-modal
                aria-labelledby={title ? titleId : undefined}
                className={`relative flex max-h-full flex-col gap-4 overflow-y-auto bg-card p-4 text-ink shadow-raised md:p-5 ${panels[variant]}`}
            >
                {variant === "sheet" && <div aria-hidden className={"mx-auto h-1 w-10 rounded-pill bg-border-strong md:hidden"} />}
                <div className={"flex items-center justify-between gap-3"}>
                    {title && <h2 id={titleId} className={"text-section-title"}>{title}</h2>}
                    <IconButton icon={X} aria-label={t("ui.close")} onClick={onClose} className={"ml-auto"} />
                </div>
                {children}
            </div>
        </div>
    )
}
