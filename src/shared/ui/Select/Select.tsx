import { type ChangeEvent, type ReactNode, type SelectHTMLAttributes, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { fieldStateClasses } from "@/shared/lib";
import { FieldHint, FieldLabel } from "@/shared/ui/Field";

export type SelectOption = {
    value: string
    label: string
}

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
    label?: string
    badge?: ReactNode
    hint?: string
    error?: string
    options: SelectOption[]
    // Пустой пункт-подсказка, показывается, пока ничего не выбрано
    placeholder?: string
}

export function Select({
    label, badge, hint, error, options, placeholder, id, value, defaultValue, onChange, className, disabled, ...props
}: SelectProps) {
    const autoId = useId()
    const selectId = id ?? autoId
    const hintId = `${selectId}-hint`
    // With a placeholder, nothing is chosen by default, so the browser must show the placeholder option
    const initialValue = defaultValue ?? (placeholder !== undefined ? "" : undefined)
    const [uncontrolledValue, setUncontrolledValue] = useState(String(initialValue ?? ""))
    const current = value !== undefined ? String(value) : uncontrolledValue
    const isEmpty = current === "" && placeholder !== undefined
    const message = error ?? hint
    const state = disabled ? "disabled" : error ? "error" : "default"
    const describedBy = [message ? hintId : undefined, props["aria-describedby"]].filter(Boolean).join(" ") || undefined

    const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
        setUncontrolledValue(event.target.value)
        onChange?.(event)
    }

    return (
        <div className={"flex flex-col gap-1 w-full"}>
            <FieldLabel htmlFor={selectId} label={label} badge={badge} />
            <div className={"relative"}>
                <select
                    {...props}
                    id={selectId}
                    value={value}
                    defaultValue={value === undefined ? initialValue : undefined}
                    onChange={handleChange}
                    disabled={disabled}
                    aria-invalid={error ? true : props["aria-invalid"]}
                    aria-describedby={describedBy}
                    className={`h-13 w-full appearance-none rounded-sm border pl-4 pr-11 text-body ${!disabled && isEmpty ? "text-ink-muted!" : ""} ${fieldStateClasses(state)} ${className ?? ""}`}
                >
                    {placeholder !== undefined && <option value="" disabled>{placeholder}</option>}
                    {options.map((option) => (
                        <option key={option.value} value={option.value} className={"text-ink"}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <ChevronDown
                    size={20}
                    aria-hidden
                    className={"pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-muted"}
                />
            </div>
            <FieldHint id={hintId} message={message} variant={error ? "error" : "hint"} />
        </div>
    )
}
