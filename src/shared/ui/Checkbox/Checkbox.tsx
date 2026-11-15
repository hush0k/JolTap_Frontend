import { type InputHTMLAttributes, type ReactNode, useEffect, useId, useRef } from "react";
import { Check, CircleAlert, Minus } from "lucide-react";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children"> & {
    // Visible label; without it pass aria-label so the checkbox keeps an accessible name
    label?: ReactNode
    // Already translated error text; shown under the row
    error?: string
    // Mixed state (e.g. "select all" with a partial selection). Controlled by the parent:
    // the component never clears it itself, so reset the prop in onChange after a click
    indeterminate?: boolean
}

const boxBase = "relative flex size-6 shrink-0 items-center justify-center rounded-sm border-2 transition-[box-shadow,transform] duration-150 motion-reduce:transition-none " +
    "[&>svg]:hidden peer-checked:[&>svg]:block peer-indeterminate:[&>svg]:block peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-focus-ring"

const boxColors = {
    default: "border-border-strong bg-card peer-checked:border-primary peer-checked:bg-primary peer-indeterminate:border-primary peer-indeterminate:bg-primary " +
        "text-on-primary group-hover:border-ink group-hover:peer-checked:border-primary group-hover:peer-indeterminate:border-primary " +
        "group-hover:shadow-[0_0_0_8px_var(--color-surface-soft)] group-active:shadow-[0_0_0_10px_var(--color-active-bg)] group-active:scale-[.92]",
    error: "border-danger bg-card peer-checked:border-primary peer-checked:bg-primary peer-indeterminate:border-primary peer-indeterminate:bg-primary " +
        "text-on-primary group-hover:shadow-[0_0_0_8px_var(--color-surface-soft)] group-active:shadow-[0_0_0_10px_var(--color-active-bg)] group-active:scale-[.92]",
    disabled: "border-hairline bg-disabled-bg text-disabled-ink peer-checked:bg-hairline peer-indeterminate:bg-hairline",
}

export function Checkbox({
    label, error, indeterminate = false, id, className = "", disabled, ...props
}: CheckboxProps) {
    const autoId = useId()
    const inputId = id ?? autoId
    const errorId = `${inputId}-error`
    const ref = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (ref.current) ref.current.indeterminate = indeterminate
    }, [indeterminate])

    // Error is only shown (and announced) for an enabled checkbox
    const hasError = Boolean(error) && !disabled
    const state = disabled ? "disabled" : hasError ? "error" : "default"
    const describedBy = [hasError ? errorId : undefined, props["aria-describedby"]].filter(Boolean).join(" ") || undefined
    const Icon = indeterminate ? Minus : Check

    return (
        <div className={`flex flex-col ${className}`}>
            <label
                htmlFor={inputId}
                className={`group flex min-h-11 items-center gap-3 pl-1 text-body ${disabled ? "cursor-not-allowed text-disabled-ink" : "cursor-pointer text-ink"}`}
            >
                <input
                    {...props}
                    ref={ref}
                    id={inputId}
                    type={"checkbox"}
                    disabled={disabled}
                    aria-invalid={hasError ? true : props["aria-invalid"]}
                    aria-describedby={describedBy}
                    className={"peer sr-only"}
                />
                <span aria-hidden className={`${boxBase} ${boxColors[state]}`}>
                    <Icon size={16} strokeWidth={3} />
                </span>
                {label}
            </label>
            {hasError && (
                <p id={errorId} role={"alert"} className={"flex items-center gap-1.5 text-[13px] font-semibold text-danger"}>
                    <CircleAlert size={16} aria-hidden className={"shrink-0"} />
                    {error}
                </p>
            )}
        </div>
    )
}
