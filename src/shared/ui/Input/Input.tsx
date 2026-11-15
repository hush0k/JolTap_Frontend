import { type InputHTMLAttributes, type ReactNode, useId } from "react";
import { FieldError, FieldLabel } from "@/shared/ui/Field";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
    label?: string
    badge?: ReactNode
    // Неизменяемый текст слева внутри поля, например «@»
    startAdornment?: ReactNode
    // Элемент справа внутри поля, например кнопка-иконка
    endAdornment?: ReactNode
    error?: string
    // Слой, привязанный к полю (например, календарь)
    dropdown?: ReactNode
}

export function Input({ label, badge, startAdornment, endAdornment, error, dropdown, id, ...props }: InputProps) {
    const autoId = useId()
    const inputId = id ?? autoId
    const errorId = `${inputId}-error`

    return (
        <div className={"flex flex-col gap-1 w-full"}>
            <FieldLabel htmlFor={inputId} label={label} badge={badge} />
            <div className={"relative"}>
                {startAdornment && (
                    <span className={"pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted"}>
                        {startAdornment}
                    </span>
                )}
                <input
                    {...props}
                    id={inputId}
                    aria-invalid={error ? true : props["aria-invalid"]}
                    aria-describedby={error ? errorId : props["aria-describedby"]}
                    className={`w-full input outline-none focus:border-primary disabled:cursor-not-allowed disabled:bg-surface-soft ${startAdornment ? "pl-9" : ""} ${endAdornment ? "pr-12" : ""}`}
                />
                {endAdornment && (
                    <span className={"absolute right-4 top-1/2 -translate-y-1/2 flex"}>
                        {endAdornment}
                    </span>
                )}
                {dropdown}
            </div>
            <FieldError id={errorId} message={error} />
        </div>
    )
}
