export type FieldState = "default" | "hover" | "focus" | "filled" | "error" | "success" | "disabled"

// Focus and error use a 1px border + 1px inset shadow = 2px ring without layout shift.
// Classes are written as literals: Tailwind cannot detect classes built by interpolation.
const base = "outline-none transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none"
const interactive =
    "hover:border-ink-muted focus:border-primary focus:shadow-[inset_0_0_0_1px_var(--color-primary)]"

const states: Record<FieldState, string> = {
    default: `border-border-strong bg-card text-ink ${interactive}`,
    hover: "border-ink-muted bg-card text-ink focus:border-primary focus:shadow-[inset_0_0_0_1px_var(--color-primary)]",
    focus: "border-primary bg-card text-ink shadow-[inset_0_0_0_1px_var(--color-primary)]",
    filled: `border-border-strong bg-card text-ink ${interactive}`,
    error: "border-danger bg-card text-ink shadow-[inset_0_0_0_1px_var(--color-danger)]",
    success: "border-success bg-card text-ink shadow-[inset_0_0_0_1px_var(--color-success)]",
    disabled: "cursor-not-allowed border-border-strong bg-disabled-bg text-disabled-ink",
}

// Border and background classes of an input by state. No active:scale: the field is not "pressed".
export function fieldStateClasses(state: FieldState): string {
    return `${base} ${states[state]}`
}
