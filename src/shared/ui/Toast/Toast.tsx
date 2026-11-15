import { useEffect } from "react";

export type ToastProps = {
    message: string
    // Called after `duration` ms; the owner hides the toast
    onClose: () => void
    duration?: number
    className?: string
}

// Snackbar: ink pill, role=status, above the bottom bar on mobile
export function Toast({ message, onClose, duration = 2600, className = "" }: ToastProps) {
    useEffect(() => {
        const id = window.setTimeout(onClose, duration)
        return () => window.clearTimeout(id)
    }, [onClose, duration])

    return (
        <div
            role={"status"}
            className={`fixed inset-x-4 bottom-[92px] z-50 mx-auto w-fit max-w-[340px] rounded-pill bg-ink px-5 py-3 text-body-sm font-semibold text-card shadow-raised md:bottom-6 ${className}`}
        >
            {message}
        </div>
    )
}
