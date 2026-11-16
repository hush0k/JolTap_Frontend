import { type ChangeEvent, forwardRef, type InputHTMLAttributes, useId, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Search, X } from "lucide-react";

export type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
    // Visually hidden label; defaults to the common "Search" string
    label?: string
    // Called after the clear button resets the value
    onClear?: () => void
    // "md" is 44px high (default), "sm" is 40px for dense bars such as the header
    size?: "md" | "sm"
}

const fieldSizes = {
    md: "h-11 pl-[46px] pr-12",
    sm: "h-10 pl-10 pr-10",
}
const iconSizes = { md: 20, sm: 18 }
const iconPositions = { md: "left-4 top-3", sm: "left-3.5 top-[11px]" }
const clearPositions = { md: "right-2 top-2", sm: "right-1.5 top-[6px]" }

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
    { label, onClear, size = "md", id, className, disabled, value, defaultValue, onChange, ...props },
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
                size={iconSizes[size]}
                strokeWidth={1.8}
                aria-hidden
                className={`pointer-events-none absolute text-ink-muted ${iconPositions[size]}`}
            />
            <input
                {...props}
                ref={inputRef}
                id={fieldId}
                type={"search"}
                disabled={disabled}
                value={current}
                onChange={handleChange}
                className={`w-full rounded-pill border-0 bg-surface-soft ${fieldSizes[size]} text-base text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:appearance-none ${className ?? ""}`}
            />
            {showClear && (
                <button
                    type={"button"}
                    onClick={handleClear}
                    aria-label={t("field.clearSearch")}
                    className={`absolute ${clearPositions[size]} flex size-7 cursor-pointer items-center justify-center rounded-pill bg-card text-ink-muted before:absolute before:left-1/2 before:top-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-[''] hover:text-ink focus-visible:outline-2 focus-visible:outline-focus-ring`}
                >
                    <X size={14} strokeWidth={2.4} aria-hidden />
                </button>
            )}
        </div>
    )
})
