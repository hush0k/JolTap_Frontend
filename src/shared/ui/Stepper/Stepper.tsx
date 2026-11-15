import { type ReactNode, useId } from "react";
import { useTranslation } from "react-i18next";
import { Minus, Plus } from "lucide-react";
import { FieldHint } from "@/shared/ui/Field";

export type StepperProps = {
    value: number
    onChange: (value: number) => void
    min?: number
    max?: number
    step?: number
    // Visible label; without it pass aria-label so the group keeps an accessible name
    label?: ReactNode
    "aria-label"?: string
    disabled?: boolean
    // Already translated error text
    error?: string
    hint?: string
    id?: string
    name?: string
    className?: string
}

const buttonClasses =
    "flex size-11 shrink-0 items-center justify-center rounded-pill border border-border-strong bg-card text-ink-muted " +
    "transition-colors motion-reduce:transition-none " +
    "enabled:hover:bg-surface-soft enabled:active:bg-active-bg " +
    "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus-ring " +
    "disabled:cursor-not-allowed disabled:border-hairline disabled:bg-disabled-bg disabled:text-disabled-ink"

export function Stepper({
    value, onChange, min = 1, max = 10, step = 1, label, disabled = false, error, hint, id, name, className = "",
    "aria-label": ariaLabel,
}: StepperProps) {
    const { t } = useTranslation("common")
    const autoId = useId()
    const groupId = id ?? autoId
    const s = step > 0 ? step : 1
    const labelId = `${groupId}-label`
    const messageId = `${groupId}-message`

    const hasError = Boolean(error) && !disabled
    const message = hasError ? error : hint
    const describedBy = message ? messageId : undefined

    return (
        <div className={`flex flex-col gap-1 ${className}`}>
            {label && <div id={labelId} className={"font-bold"}>{label}</div>}
            <div
                id={groupId}
                role={"group"}
                aria-labelledby={label ? labelId : undefined}
                aria-label={label ? undefined : ariaLabel}
                aria-invalid={hasError || undefined}
                aria-describedby={describedBy}
                className={"flex items-center gap-3"}
            >
                <button
                    type={"button"}
                    aria-label={t("field.decrease")}
                    disabled={disabled || value <= min}
                    onClick={() => onChange(Math.max(min, value - s))}
                    className={buttonClasses}
                >
                    <Minus aria-hidden size={20} />
                </button>
                <output
                    aria-live={"polite"}
                    className={`min-w-8 text-center text-num-lg ${disabled ? "text-disabled-ink" : "text-ink"}`}
                >
                    {value}
                </output>
                <button
                    type={"button"}
                    aria-label={t("field.increase")}
                    disabled={disabled || value >= max}
                    onClick={() => onChange(Math.min(max, value + s))}
                    className={buttonClasses}
                >
                    <Plus aria-hidden size={20} />
                </button>
                {name && <input type={"hidden"} name={name} value={value} disabled={disabled} />}
            </div>
            <FieldHint id={messageId} message={message} variant={hasError ? "error" : "hint"} reserve={false} />
        </div>
    )
}
