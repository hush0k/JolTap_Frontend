import type { ReactNode } from "react";

type FieldLabelProps = {
    htmlFor?: string
    label?: string
    // Пометка справа от подписи, например «обязательно»
    badge?: ReactNode
    // Произвольный элемент справа (ссылка «Забыли пароль?» и т.п.)
    aside?: ReactNode
}

export function FieldLabel({ htmlFor, label, badge, aside }: FieldLabelProps) {
    if (!label && !badge && !aside) return null

    return (
        <div className={"flex flex-row items-baseline justify-between gap-3"}>
            <label htmlFor={htmlFor} className={"font-bold"}>
                {label}
                {badge && <span className={"ml-2 text-body-sm font-semibold text-primary"}>{badge}</span>}
            </label>
            {aside}
        </div>
    )
}
