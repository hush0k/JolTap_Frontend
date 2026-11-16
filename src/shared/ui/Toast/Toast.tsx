import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { CircleAlert, CircleCheck, Lightbulb, Trash2, X, type LucideIcon } from "lucide-react";

export type ToastKind = "ok" | "bad" | "info" | "undo"
export type ToastProps = {
    message: string
    kind?: ToastKind
    // Called after `duration` ms; the owner hides the toast
    onClose: () => void
    // Default 4000ms, 6000ms for bad and undo
    duration?: number
    // Optional action button (label defaults to "Undo" for the undo kind)
    onAction?: () => void
    actionLabel?: string
    className?: string
}

const kinds: Record<ToastKind, { icon: LucideIcon; chip: string; text: string; title: "ui.toastOk" | "ui.toastBad" | "ui.toastInfo" | "ui.toastUndo" }> = {
    ok: { icon: CircleCheck, chip: "bg-active-bg text-success", text: "text-success", title: "ui.toastOk" },
    bad: { icon: CircleAlert, chip: "bg-surface-soft text-danger", text: "text-danger", title: "ui.toastBad" },
    info: { icon: Lightbulb, chip: "bg-active-bg text-active-ink", text: "text-active-ink", title: "ui.toastInfo" },
    undo: { icon: Trash2, chip: "bg-surface-soft text-ink", text: "text-ink", title: "ui.toastUndo" },
}

export function Toast({ message, kind = "ok", onClose, duration, onAction, actionLabel, className = "" }: ToastProps) {
    const { t } = useTranslation("common")
    const ms = duration ?? (kind === "bad" || kind === "undo" ? 6000 : 4000)
    const { icon: Icon, chip, text, title } = kinds[kind]

    const onCloseRef = useRef(onClose)
    useEffect(() => { onCloseRef.current = onClose })

    useEffect(() => {
        const id = window.setTimeout(() => onCloseRef.current(), ms)
        return () => window.clearTimeout(id)
    }, [ms])

    const action = onAction && (actionLabel ?? (kind === "undo" ? t("ui.undo") : undefined))

    return (
        <div
            role={kind === "bad" ? "alert" : "status"}
            className={`fixed inset-x-4 bottom-[92px] z-50 mx-auto flex max-w-[440px] items-center gap-3 overflow-hidden rounded-md ` +
                `bg-card py-3 pl-3.5 pr-1 text-ink shadow-raised md:bottom-6 ${className}`}
        >
            <span aria-hidden className={`flex size-8 shrink-0 items-center justify-center rounded-pill ${chip}`}>
                <Icon size={18} />
            </span>
            <p className={"min-w-0 flex-1 text-body-sm leading-[1.4]"}>
                <strong className={`font-bold ${text}`}>{t(title)}</strong> {message}
            </p>
            {action && (
                <button
                    type={"button"}
                    onClick={() => { onAction?.(); onClose() }}
                    className={"h-11 shrink-0 cursor-pointer rounded-pill px-3 text-button underline transition-colors hover:bg-surface-soft " +
                        "motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"}
                >
                    {action}
                </button>
            )}
            <button
                type={"button"}
                aria-label={t("ui.closeNotification")}
                onClick={onClose}
                className={"flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-pill transition-colors hover:bg-surface-soft " +
                    "motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"}
            >
                <X aria-hidden size={18} />
            </button>
            <span
                aria-hidden
                className={`absolute inset-x-0 bottom-0 h-[3px] origin-left animate-toast-progress bg-current motion-reduce:animate-none ${text}`}
                style={{ animationDuration: `${ms}ms` }}
            />
        </div>
    )
}
