import { createContext, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, useContext, useId, useState } from "react";
import { CircleAlert } from "lucide-react";

type RadioGroupContextValue = {
    name: string
    value: string | undefined
    disabled: boolean
    hasError: boolean
    select: (value: string) => void
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children" | "value"> & {
    value: string
    // Visible label; without it pass aria-label so the radio keeps an accessible name
    label?: ReactNode
}

const circleBase = "relative flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-[box-shadow,transform] duration-150 motion-reduce:transition-none " +
    "[&>span]:hidden peer-checked:[&>span]:block peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-focus-ring"

const circleColors = {
    default: "border-border-strong bg-card peer-checked:border-primary group-hover:border-ink group-hover:peer-checked:border-primary " +
        "group-hover:shadow-[0_0_0_8px_var(--color-surface-soft)] group-active:shadow-[0_0_0_10px_var(--color-active-bg)] group-active:scale-[.92]",
    error: "border-danger bg-card peer-checked:border-primary " +
        "group-hover:shadow-[0_0_0_8px_var(--color-surface-soft)] group-active:shadow-[0_0_0_10px_var(--color-active-bg)] group-active:scale-[.92]",
    disabled: "border-hairline bg-disabled-bg",
}

const dotColors = {
    default: "bg-primary",
    disabled: "bg-hairline",
}

export function Radio({ label, id, value, className = "", disabled, checked, onChange, name, ...props }: RadioProps) {
    const autoId = useId()
    const inputId = id ?? autoId
    const group = useContext(RadioGroupContext)

    const isDisabled = Boolean(disabled) || Boolean(group?.disabled)
    const state = isDisabled ? "disabled" : group?.hasError ? "error" : "default"
    const dotState = isDisabled ? "disabled" : "default"

    const groupProps = group
        ? { name: group.name, checked: group.value === value }
        : { name, checked }

    return (
        <label
            htmlFor={inputId}
            className={`group flex min-h-11 items-center gap-3 pl-1 text-body ${isDisabled ? "cursor-not-allowed text-disabled-ink" : "cursor-pointer text-ink"} ${className}`}
        >
            <input
                {...props}
                {...groupProps}
                id={inputId}
                type={"radio"}
                value={value}
                disabled={isDisabled}
                onChange={(event) => {
                    group?.select(value)
                    onChange?.(event)
                }}
                className={"peer sr-only"}
            />
            <span aria-hidden className={`${circleBase} ${circleColors[state]}`}>
                <span className={`size-3 rounded-full ${dotColors[dotState]}`} />
            </span>
            {label}
        </label>
    )
}

type RadioGroupBaseProps = Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "children" | "defaultValue"> & {
    name?: string
    value?: string
    defaultValue?: string
    onChange?: (value: string) => void
    // Already translated error text; shown under the group
    error?: string
    disabled?: boolean
    children: ReactNode
}

export type RadioGroupProps = RadioGroupBaseProps & (
    | { "aria-label": string, label?: ReactNode }
    | { label: ReactNode, "aria-label"?: string }
)

export function RadioGroup({
    name, value, defaultValue, onChange, error, disabled = false, label, className = "", children, id, ...props
}: RadioGroupProps) {
    const autoId = useId()
    const groupId = id ?? autoId
    const labelId = `${groupId}-label`
    const errorId = `${groupId}-error`
    const [innerValue, setInnerValue] = useState<string | undefined>(defaultValue)

    const currentValue = value !== undefined ? value : innerValue
    const hasError = Boolean(error) && !disabled
    const describedBy = [hasError ? errorId : undefined, props["aria-describedby"]].filter(Boolean).join(" ") || undefined

    const select = (next: string) => {
        if (value === undefined) setInnerValue(next)
        onChange?.(next)
    }

    return (
        <div className={`flex flex-col ${className}`}>
            {label && <div id={labelId} className={"text-body font-semibold text-ink"}>{label}</div>}
            <div
                {...props}
                id={groupId}
                role={"radiogroup"}
                aria-labelledby={label ? labelId : undefined}
                aria-invalid={hasError ? true : props["aria-invalid"]}
                aria-describedby={describedBy}
                className={"flex flex-col"}
            >
                <RadioGroupContext.Provider value={{ name: name ?? groupId, value: currentValue, disabled, hasError, select }}>
                    {children}
                </RadioGroupContext.Provider>
            </div>
            {hasError && (
                <p id={errorId} role={"alert"} className={"flex items-center gap-1.5 text-[13px] font-semibold text-danger"}>
                    <CircleAlert size={16} aria-hidden className={"shrink-0"} />
                    {error}
                </p>
            )}
        </div>
    )
}
