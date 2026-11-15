export type StateStyle = { color: string; hover: string; disabled: string }

export type ButtonVariant = "primary" | "outline" | "text"

export const buttonVariants: Record<ButtonVariant, StateStyle> = {
    primary: { color: "bg-primary text-on-primary", hover: "hover:bg-primary/90", disabled: "bg-disabled-bg text-disabled-ink" },
    outline: { color: "border border-border-strong bg-transparent text-ink", hover: "hover:bg-surface-soft", disabled: "border border-border-strong bg-disabled-bg text-disabled-ink" },
    text:    { color: "bg-transparent text-ink", hover: "hover:bg-surface-soft", disabled: "bg-transparent text-disabled-ink" },
}

export function buttonStateClasses(style: StateStyle, disabled: boolean, loading: boolean): string {
    if (disabled) return `cursor-not-allowed ${style.disabled}`
    if (loading) return `cursor-wait ${style.color}`
    return `cursor-pointer active:scale-95 motion-reduce:active:scale-100 ${style.color} ${style.hover}`
}
