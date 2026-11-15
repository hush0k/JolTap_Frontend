import { type ReactNode, useId } from "react";

export type TooltipProps = {
    // Already translated text
    text: string
    // Single focusable trigger
    children: ReactNode
    className?: string
}

export function Tooltip({ text, children, className = "" }: TooltipProps) {
    const id = useId()
    return (
        <span className={`group relative inline-flex ${className}`} aria-describedby={id}>
            {children}
            <span
                id={id}
                role={"tooltip"}
                className={"pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 w-max max-w-[240px] -translate-x-1/2 " +
                    "rounded-sm bg-ink px-3 py-2 text-tag text-card shadow-raised opacity-0 transition-opacity duration-150 " +
                    "motion-reduce:transition-none group-hover:opacity-100 group-focus-within:opacity-100"}
            >
                {text}
            </span>
        </span>
    )
}
