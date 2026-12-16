import { type InputHTMLAttributes, type ReactNode, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { type LucideIcon, X } from "lucide-react";
import { fieldStateClasses } from "@/shared/lib";
import { FieldHint, FieldLabel } from "@/shared/ui/Field";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
    label?: string
    badge?: ReactNode
    // Пометка «необязательно» у подписи
    optional?: boolean
    hint?: string
    error?: string
    // Сообщение об успехе (галочка + текст), зелёная рамка
    success?: string
    startIcon?: LucideIcon
    // Неизменяемый текст слева внутри поля, например «@»
    prefix?: ReactNode
    // Устаревший псевдоним prefix
    startAdornment?: ReactNode
    // Кнопка очистки; нужна управляемая value
    clearable?: boolean
    onClear?: () => void
    // Элемент справа внутри поля, например кнопка-иконка (до 44x44)
    endAdornment?: ReactNode
    // Произвольный элемент справа от подписи
    labelAside?: ReactNode
    // Слой, привязанный к полю (например, календарь)
    dropdown?: ReactNode
    // false: не резервировать строку под подсказку (компактные блоки, например фильтры)
    reserveHint?: boolean
}

export function Input({
    label, badge, optional, hint, error, success, startIcon: StartIcon, prefix, startAdornment,
    clearable, onClear, endAdornment, labelAside, dropdown, reserveHint = true, id, className, disabled, ...props
}: InputProps) {
    const { t } = useTranslation("common")
    const autoId = useId()
    const inputId = id ?? autoId
    const hintId = `${inputId}-hint`
    const inputRef = useRef<HTMLInputElement>(null)

    const lead = prefix ?? startAdornment
    const message = error ?? success ?? hint
    const variant = error ? "error" : success ? "success" : "hint"
    const state = disabled ? "disabled" : error ? "error" : success ? "success" : "default"
    const showClear = Boolean(clearable) && !disabled && String(props.value ?? "") !== ""

    const left = StartIcon ? "pl-11" : lead ? "pl-9" : "pl-4"
    const right = showClear && endAdornment ? "pr-24" : showClear || endAdornment ? "pr-12" : "pr-4"
    const describedBy = [message ? hintId : undefined, props["aria-describedby"]].filter(Boolean).join(" ") || undefined

    const handleClear = () => {
        onClear?.()
        inputRef.current?.focus()
    }

    return (
        <div className={"flex flex-col gap-1 w-full"}>
            <FieldLabel htmlFor={inputId} label={label} badge={badge} optional={optional} aside={labelAside} />
            <div className={"relative"}>
                {StartIcon && (
                    <StartIcon
                        size={20}
                        aria-hidden
                        className={"pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted"}
                    />
                )}
                {!StartIcon && lead && (
                    <span className={"pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted"}>
                        {lead}
                    </span>
                )}
                <input
                    {...props}
                    ref={inputRef}
                    id={inputId}
                    disabled={disabled}
                    aria-invalid={error ? true : props["aria-invalid"]}
                    aria-describedby={describedBy}
                    className={`h-13 w-full rounded-sm border text-body placeholder:text-ink-muted ${left} ${right} ${fieldStateClasses(state)} ${className ?? ""}`}
                />
                <div className={"absolute right-1 top-1/2 flex -translate-y-1/2 items-center"}>
                    {showClear && (
                        <button
                            type={"button"}
                            onClick={handleClear}
                            aria-label={t("field.clear")}
                            className={"flex size-11 cursor-pointer items-center justify-center text-ink-muted hover:text-ink"}
                        >
                            <X size={18} aria-hidden />
                        </button>
                    )}
                    {endAdornment}
                </div>
                {dropdown}
            </div>
            <FieldHint id={hintId} message={message} variant={variant} reserve={reserveHint} />
        </div>
    )
}
