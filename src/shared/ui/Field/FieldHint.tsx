import { Check, CircleAlert } from "lucide-react";

export type FieldHintVariant = "hint" | "error" | "success"

type FieldHintProps = {
    id?: string
    message?: string
    variant?: FieldHintVariant
    // Резервировать высоту 20px, чтобы вёрстка не прыгала при появлении текста
    reserve?: boolean
}

const colors: Record<FieldHintVariant, string> = {
    hint: "text-ink-muted",
    error: "text-danger",
    success: "text-success",
}

// Строка под полем: подсказка, ошибка или успех. Ошибка и успех всегда с иконкой и словом, не только цветом
export function FieldHint({ id, message, variant = "hint", reserve = true }: FieldHintProps) {
    if (!message) return reserve ? <div aria-hidden className={"min-h-5"} /> : null

    const Icon = variant === "error" ? CircleAlert : variant === "success" ? Check : null

    return (
        <p
            id={id}
            role={variant === "error" ? "alert" : undefined}
            className={`flex min-h-5 items-center gap-1.5 text-body-sm ${colors[variant]}`}
        >
            {Icon && <Icon size={16} aria-hidden className={"shrink-0"} />}
            {message}
        </p>
    )
}
