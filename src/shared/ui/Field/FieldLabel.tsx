import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

type FieldLabelProps = {
    htmlFor?: string
    label?: string
    // Пометка справа от подписи, например «обязательно»
    badge?: ReactNode
    // Пометка «необязательно» рядом с подписью
    optional?: boolean
    // Произвольный элемент справа (ссылка «Забыли пароль?» и т.п.)
    aside?: ReactNode
}

export function FieldLabel({ htmlFor, label, badge, optional, aside }: FieldLabelProps) {
    const { t } = useTranslation("common")
    if (!label && !badge && !aside) return null

    return (
        <div className={"flex flex-row items-baseline justify-between gap-3"}>
            <span className={"flex items-baseline gap-2"}>
                <label htmlFor={htmlFor} className={"font-bold"}>
                    {label}
                    {badge && <span className={"ml-2 text-body-sm font-semibold text-primary"}>{badge}</span>}
                </label>
                {optional && <span className={"text-body-sm text-ink-muted"}>{t("field.optional")}</span>}
            </span>
            {aside}
        </div>
    )
}
