import { useRef, type KeyboardEvent, type ReactNode } from "react";

export type TabItem = { value: string; label: ReactNode }
export type TabsProps = {
    items: TabItem[]
    value: string
    onChange: (value: string) => void
    // "underline" is the default tab bar, "segment" is the segmented control
    variant?: "underline" | "segment"
    // Smaller text on one line, the tabs take only the width of their labels
    compact?: boolean
    "aria-label"?: string
    className?: string
}

export function Tabs({ items, value, onChange, variant = "underline", compact = false, className = "", "aria-label": ariaLabel }: TabsProps) {
    const refs = useRef<(HTMLButtonElement | null)[]>([])
    const segment = variant === "segment"

    const onKeyDown = (e: KeyboardEvent, index: number) => {
        const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
        if (!dir) return
        e.preventDefault()
        const next = (index + dir + items.length) % items.length
        onChange(items[next].value)
        refs.current[next]?.focus()
    }

    return (
        <div
            role={segment ? "radiogroup" : "tablist"}
            aria-label={ariaLabel}
            className={segment
                ? `flex gap-1 rounded-field bg-surface-soft p-1 ${className}`
                : `flex ${className}`}
        >
            {items.map((item, i) => {
                const active = item.value === value
                return (
                    <button
                        key={item.value}
                        ref={(el) => { refs.current[i] = el }}
                        type={"button"}
                        role={segment ? "radio" : "tab"}
                        aria-checked={segment ? active : undefined}
                        aria-selected={segment ? undefined : active}
                        tabIndex={active ? 0 : -1}
                        onClick={() => onChange(item.value)}
                        onKeyDown={(e) => onKeyDown(e, i)}
                        className={`${compact ? "shrink-0" : "flex-1"} cursor-pointer transition-colors motion-reduce:transition-none ` +
                            `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ` +
                            (segment
                                ? `min-h-11 rounded-sm px-3 text-button ${active ? "bg-card text-ink shadow-card" : "text-ink-muted hover:text-ink"}`
                                : `flex ${compact ? "h-10 whitespace-nowrap text-body-sm" : "h-12 text-body"} items-center justify-center ${active ? "font-semibold text-ink" : "font-normal text-ink-muted hover:text-ink"}`)}
                    >
                        {segment ? item.label : (
                            <span className={`inline-flex h-full items-center border-b-2 px-0.5 ${active ? "border-primary" : "border-transparent"}`}>{item.label}</span>
                        )}
                    </button>
                )
            })}
        </div>
    )
}
