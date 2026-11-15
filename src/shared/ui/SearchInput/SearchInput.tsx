import { type ChangeEvent, forwardRef, type InputHTMLAttributes, useId, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Search, X } from "lucide-react";

export type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
    // Visually hidden label; defaults to the common "Search" string
    label?: string
    // Called after the clear button resets the value
    onClear?: () => void
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
    { label, onClear, id, className, disabled, value, defaultValue, onChange, ...props },
    ref,
) {
    const { t } = useTranslation("common")
    const autoId = useId()
    const fieldId = id ?? autoId
    const inputRef = useRef<HTMLInputElement>(null)
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement)

    // Uncontrolled mode: keep the value internally
    const [innerValue, setInnerValue] = useState(String(defaultValue ?? ""))
    const current = value !== undefined ? String(value) : innerValue
    const showClear = current !== "" && !disabled

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setInnerValue(e.target.value)
        onChange?.(e)
    }

    const handleClear = () => {
        const input = inputRef.current
        if (input) {
            // Native setter + input event makes React fire a real onChange with target.value === ""
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set
            setter?.call(input, "")
            input.dispatchEvent(new Event("input", { bubbles: true }))
        }
        setInnerValue("")
        onClear?.()
        input?.focus()
    }

    return (
        <div className={"relative w-full"}>
            <label htmlFor={fieldId} className={"sr-only"}>{label ?? t("field.search")}</label>
            <Search
                size={20}
                strokeWidth={1.8}
                aria-hidden
                className={"pointer-events-none absolute left-4 top-3 text-ink-muted"}
            />
            <input
                {...props}
                ref={inputRef}
                id={fieldId}
                type={"search"}
                disabled={disabled}
                value={current}
                onChange={handleChange}
                className={`h-11 w-full rounded-pill border-0 bg-surface-soft pl-[46px] pr-12 text-base text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:appearance-none ${className ?? ""}`}
            />
            {showClear && (
                <button
                    type={"button"}
                    onClick={handleClear}
                    aria-label={t("field.clearSearch")}
                    className={"absolute right-2 top-2 flex size-7 cursor-pointer items-center justify-center rounded-pill bg-card text-ink-muted before:absolute before:left-1/2 before:top-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-[''] hover:text-ink focus-visible:outline-2 focus-visible:outline-focus-ring"}
                >
                    <X size={14} strokeWidth={2.4} aria-hidden />
                </button>
            )}
        </div>
    )
})
