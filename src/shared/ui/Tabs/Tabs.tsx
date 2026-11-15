import { useRef, type KeyboardEvent } from "react";

export type TabItem = { value: string; label: string }
export type TabsProps = {
    items: TabItem[]
    value: string
    onChange: (value: string) => void
    // "underline" is the default tab bar, "segment" is the segmented control
    variant?: "underline" | "segment"
    "aria-label"?: string
    className?: string
}

export function Tabs({ items, value, onChange, variant = "underline", className = "", "aria-label": ariaLabel }: TabsProps) {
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
                : `flex border-b border-hairline ${className}`}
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
                        className={`flex-1 cursor-pointer text-button transition-colors motion-reduce:transition-none ` +
                            `focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring ` +
                            (segment
                                ? `min-h-11 rounded-sm px-3 ${active ? "bg-card text-ink shadow-card" : "text-ink-muted hover:text-ink"}`
                                : `h-12 border-b-[3px] px-4 ${active ? "border-primary text-ink" : "border-transparent text-ink-muted hover:text-ink"}`)}
                    >
                        {item.label}
                    </button>
                )
            })}
        </div>
    )
}
