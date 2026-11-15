import { type ChangeEvent, type ReactNode, type TextareaHTMLAttributes, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { fieldStateClasses } from "@/shared/lib";
import { FieldHint, FieldLabel } from "@/shared/ui/Field";

const DEFAULT_MAX_LENGTH = 1000

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
    label?: string
    // "Optional" text in the bottom row (left); a hint/error/success message takes priority
    optional?: boolean
    hint?: string
    error?: string
    // Success message (check + text), green border
    success?: string
    // Arbitrary element on the right of the label
    labelAside?: ReactNode
    // Show the "N / max" counter under the field
    showCounter?: boolean
}

export function Textarea({
    label, optional, hint, error, success, labelAside, showCounter = true,
    id, className, disabled, maxLength = DEFAULT_MAX_LENGTH, onChange, ...props
}: TextareaProps) {
    const { t } = useTranslation("common")
    const autoId = useId()
    const fieldId = id ?? autoId
    const hintId = `${fieldId}-hint`

    // Uncontrolled mode: track the length internally.
    // The counter updates only on change, so form.reset() will not update it.
    const [innerLength, setInnerLength] = useState(String(props.defaultValue ?? "").length)
    const length = props.value !== undefined ? String(props.value).length : innerLength

    const message = error ?? success ?? hint
    const variant = error ? "error" : success ? "success" : "hint"
    const state = disabled ? "disabled" : error ? "error" : success ? "success" : "default"
    const describedBy = [message ? hintId : undefined, props["aria-describedby"]].filter(Boolean).join(" ") || undefined

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        setInnerLength(e.target.value.length)
        onChange?.(e)
    }

    return (
        <div className={"flex flex-col gap-1 w-full"}>
            <FieldLabel htmlFor={fieldId} label={label} aside={labelAside} />
            <textarea
                {...props}
                id={fieldId}
                disabled={disabled}
                maxLength={maxLength}
                onChange={handleChange}
                aria-invalid={error ? true : props["aria-invalid"]}
                aria-describedby={describedBy}
                className={`min-h-[104px] w-full resize-y rounded-sm border px-4 py-3.5 text-body leading-normal placeholder:text-ink-muted ${fieldStateClasses(state)} ${className ?? ""}`}
            />
            <div className={"flex items-start justify-between gap-3"}>
                <div className={"min-w-0 flex-1"}>
                    {message ? (
                        <FieldHint id={hintId} message={message} variant={variant} />
                    ) : (
                        optional && <span className={"text-body-sm font-normal text-ink-muted"}>{t("field.optionalCapital")}</span>
                    )}
                </div>
                {showCounter && (
                    <span aria-hidden className={"flex min-h-5 shrink-0 items-center text-body-sm font-normal text-ink-muted"}>
                        {t("field.counter", { count: length, max: maxLength })}
                    </span>
                )}
            </div>
        </div>
    )
}
