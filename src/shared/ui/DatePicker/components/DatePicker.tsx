import { type ChangeEvent, type InputHTMLAttributes, type ReactNode, useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoCalendarClearOutline } from "react-icons/io5";
import { Input } from "@/shared/ui/Input";
import { formatDisplay, formatTyped, parseDisplay, parseIso } from "../helpers/date";
import { useDismiss } from "../helpers/useDismiss";
import { CalendarPopover } from "./CalendarPopover";

type DatePickerProps = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "min" | "max"> & {
    label?: string
    badge?: ReactNode
    error?: string
    // false: не резервировать строку под подсказку
    reserveHint?: boolean
    // Значение в формате ДД.ММ.ГГГГ (как видит человек)
    value: string
    onValueChange: (value: string) => void
    pickerLabel?: string
    // Границы в формате ГГГГ-ММ-ДД
    min?: string
    max?: string
}

export function DatePicker({ value, onValueChange, pickerLabel, placeholder, min, max, disabled, ...props }: DatePickerProps) {
    const { t } = useTranslation("datePicker")
    const [open, setOpen] = useState(false)
    const rootRef = useRef<HTMLDivElement>(null)
    const toggleRef = useRef<HTMLButtonElement>(null)

    const close = useCallback((returnFocus: boolean) => {
        setOpen(false)
        if (returnFocus) toggleRef.current?.focus()
    }, [])

    const handleDismiss = useCallback((reason: "outside" | "escape") => close(reason === "escape"), [close])
    useDismiss(rootRef, open, handleDismiss)

    const commit = (date: Date | null) => {
        onValueChange(date ? formatDisplay(date) : "")
        close(true)
    }

    return (
        <div ref={rootRef} className={"w-full"}>
            <Input
                {...props}
                type={"text"}
                inputMode={"numeric"}
                disabled={disabled}
                placeholder={placeholder ?? t("placeholder")}
                value={value}
                onChange={(e: ChangeEvent<HTMLInputElement>) => onValueChange(formatTyped(e.target.value))}
                endAdornment={
                    <button
                        ref={toggleRef}
                        type={"button"}
                        onClick={() => setOpen((prev) => !prev)}
                        disabled={disabled}
                        aria-label={pickerLabel ?? t("openCalendar")}
                        aria-haspopup={"dialog"}
                        aria-expanded={open}
                        className={`flex size-11 items-center justify-center transition-colors hover:text-ink disabled:cursor-not-allowed ${open ? "text-primary" : "text-ink-muted"}`}
                    >
                        <IoCalendarClearOutline size={20} />
                    </button>
                }
                dropdown={open && (
                    <CalendarPopover
                        label={t("calendar")}
                        value={parseDisplay(value)}
                        min={parseIso(min)}
                        max={parseIso(max)}
                        onDone={commit}
                        onClear={() => commit(null)}
                        onClose={() => close(true)}
                    />
                )}
            />
        </div>
    )
}
