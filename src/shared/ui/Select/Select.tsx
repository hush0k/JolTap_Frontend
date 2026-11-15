import { type ReactNode, type SelectHTMLAttributes, useId } from "react";
import { ChevronDown } from "lucide-react";
import { FieldLabel } from "@/shared/ui/Field";

export type SelectOption = {
    value: string
    label: string
}

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
    label?: string
    badge?: ReactNode
    options: SelectOption[]
    // Пустой пункт-подсказка, показывается, пока ничего не выбрано
    placeholder?: string
}

export function Select({ label, badge, options, placeholder, id, value, ...props }: SelectProps) {
    const autoId = useId()
    const selectId = id ?? autoId
    const isEmpty = value === "" || value === undefined

    return (
        <div className={"flex flex-col gap-1 w-full"}>
            <FieldLabel htmlFor={selectId} label={label} badge={badge} />
            <div className={"relative"}>
                <select
                    {...props}
                    id={selectId}
                    value={value}
                    className={`w-full input h-13 rounded-sm appearance-none pr-11 outline-none focus:border-primary disabled:cursor-not-allowed disabled:bg-surface-soft ${isEmpty ? "text-ink-muted" : ""}`}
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
        </div>
    )
}
