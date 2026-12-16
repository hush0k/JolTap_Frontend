import { type ReactNode, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { IconButton } from "@/shared/ui/IconButton";
import { acquireScrollLock, releaseScrollLock } from "./helpers/scrollLock";

export type ModalVariant = "sheet" | "modal" | "drawer" | "fullscreen"
type ModalBaseProps = {
    open: boolean
    onClose: () => void
    // sheet: bottom sheet on mobile and centered modal from md; drawer: left panel 300px;
    // fullscreen: edge-to-edge dark layer (media viewer), content fills the panel
    variant?: ModalVariant
    // Wider panel (560px) for long forms; only the sheet and modal variants
    wide?: boolean
    children: ReactNode
}
// Accessible name is required: either a visible title or an aria-label (both already translated)
export type ModalProps = ModalBaseProps & (
    | { title: string; "aria-label"?: string }
    | { title?: undefined; "aria-label": string }
)

// Written out in full: Tailwind only generates classes it finds as complete strings in the source
// Centered panels keep a gap from the top and bottom of the screen (the bottom sheet on a phone stays flush)
const rootGaps: Record<ModalVariant, string> = {
    sheet: "md:py-6",
    modal: "py-4 md:py-6",
    drawer: "",
    fullscreen: "",
}

const widePanels: Partial<Record<ModalVariant, string>> = {
    sheet: "mt-auto w-full rounded-t-md md:m-auto md:max-w-[560px] md:rounded-md",
    modal: "m-auto w-full max-w-[560px] rounded-md",
}

const panels: Record<ModalVariant, string> = {
    sheet: "mt-auto w-full rounded-t-md md:m-auto md:max-w-[480px] md:rounded-md",
    modal: "m-auto w-full max-w-[480px] rounded-md",
    drawer: "h-full w-[300px] max-w-full rounded-r-lg animate-drawer-in motion-reduce:animate-none",
    fullscreen: "h-full w-full",
}

// Panel surface per variant: fullscreen is a dark media layer, the rest are cards
const surfaces: Record<ModalVariant, string> = {
    sheet: "gap-4 bg-card p-4 text-ink shadow-raised md:p-5",
    modal: "gap-4 bg-card p-4 text-ink shadow-raised md:p-5",
    drawer: "gap-4 bg-card p-4 text-ink shadow-raised md:p-5",
    fullscreen: "bg-scrim-strong text-on-scrim",
}

const focusable = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])"

export function Modal({ open, onClose, title, "aria-label": ariaLabel, variant = "sheet", wide = false, children }: ModalProps) {
    const { t } = useTranslation("common")
    const titleId = useId()
    const hasTitle = Boolean(title)
    const panelRef = useRef<HTMLDivElement>(null)
    const rootRef = useRef<HTMLDivElement>(null)
    const onCloseRef = useRef(onClose)
    useEffect(() => { onCloseRef.current = onClose })

    useEffect(() => {
        if (!open) return
        const id = Symbol("modal")
        acquireScrollLock(id)
        const panel = () => panelRef.current
        // "topmost = last in DOM order": every modal is portaled to document.body with the same z-50,
        // so DOM order equals stacking order. Revisit if modals get different z-indexes.
        const isTop = () => {
            const roots = document.querySelectorAll("[data-modal-root]")
            return roots[roots.length - 1] === rootRef.current
        }
        const items = () => Array.from(panel()?.querySelectorAll<HTMLElement>(focusable) ?? [])

        const onKeyDown = (e: globalThis.KeyboardEvent) => {
            // Only the topmost modal reacts
            if (!isTop()) return
            if (e.key === "Escape") {
                if (e.defaultPrevented || e.isComposing) return
                e.stopImmediatePropagation()
                onCloseRef.current()
                return
            }
            if (e.key !== "Tab") return
            const nodes = items()
            if (!nodes.length) { e.preventDefault(); return }
            const first = nodes[0]
            const last = nodes[nodes.length - 1]
            const active = document.activeElement
            if (!panel()?.contains(active)) {
                // Focus escaped (e.g. click on plain text): pull it back inside
                e.preventDefault()
                ;(e.shiftKey ? last : first).focus()
            } else if (e.shiftKey && active === first) { e.preventDefault(); last.focus() }
            else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus() }
        }
        const onFocusIn = (e: FocusEvent) => {
            if (isTop() && panel() && !panel()!.contains(e.target as Node)) items()[0]?.focus()
        }
        document.addEventListener("keydown", onKeyDown)
        document.addEventListener("focusin", onFocusIn)
        return () => {
            document.removeEventListener("keydown", onKeyDown)
            document.removeEventListener("focusin", onFocusIn)
            releaseScrollLock(id)
        }
    }, [open])

    useEffect(() => {
        if (!open) return
        const previous = document.activeElement as HTMLElement | null
        panelRef.current?.querySelector<HTMLElement>(focusable)?.focus()
        return () => previous?.focus()
    }, [open])

    if (!open) return null

    // Portal to body; stopPropagation keeps React synthetic events from bubbling into ancestors (e.g. a clickable card)
    return createPortal(
        <div ref={rootRef} data-modal-root onClick={(e) => e.stopPropagation()} className={`fixed inset-0 z-50 flex ${variant === "drawer" ? "justify-start" : "flex-col"} ${rootGaps[variant]}`}>
            <div aria-hidden className={"absolute inset-0 bg-scrim"} onClick={onClose} />
            <div
                ref={panelRef}
                role={"dialog"}
                aria-modal
                aria-labelledby={hasTitle ? titleId : undefined}
                aria-label={hasTitle ? undefined : ariaLabel}
                className={`relative flex max-h-full flex-col ${variant === "fullscreen" ? "overflow-hidden" : "overflow-y-auto"} ${surfaces[variant]} ${(wide && widePanels[variant]) || panels[variant]}`}
            >
                {variant === "sheet" && <div aria-hidden className={"mx-auto h-1 w-10 rounded-pill bg-border-strong md:hidden"} />}
                <div className={variant === "fullscreen" ? "absolute right-2 top-2 z-10" : "flex items-center justify-between gap-3"}>
                    {hasTitle && <h2 id={titleId} className={"text-section-title"}>{title}</h2>}
                    <IconButton
                        icon={X}
                        aria-label={t("ui.close")}
                        onClick={onClose}
                        tone={variant === "fullscreen" ? "onScrim" : "default"}
                        className={variant === "fullscreen" ? "" : "ml-auto"}
                    />
                </div>
                {children}
            </div>
        </div>,
        document.body,
    )
}
