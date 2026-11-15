import { useTranslation } from "react-i18next";
import { IoCheckmarkCircle, IoEllipseOutline } from "react-icons/io5";
import { passwordRules } from "../model/passwordRules";

type PasswordChecklistProps = {
    password: string
}

export function PasswordChecklist({ password }: PasswordChecklistProps) {
    const { t } = useTranslation("register")

    return (
        <ul className={"card grid gap-2 p-4 lg:grid-cols-2 lg:gap-x-6"}>
            {passwordRules.map((rule) => {
                const met = rule.test(password)
                return (
                    <li key={rule.id} className={`flex items-center gap-2 text-body-sm ${met ? "text-ink" : "text-ink-muted"}`}>
                        {met
                            ? <IoCheckmarkCircle size={20} aria-hidden className={"shrink-0 text-success"} />
                            : <IoEllipseOutline size={20} aria-hidden className={"shrink-0 text-ink-muted/60"} />}
                        {/* Полная формулировка на телефоне, короткая — в двухколоночной сетке на компьютере */}
                        <span className={"lg:hidden"}>{t(`password.rules.${rule.id}.full`)}</span>
                        <span className={"hidden lg:inline"}>{t(`password.rules.${rule.id}.short`)}</span>
                        <span className={"sr-only"}>{met ? t("password.ruleMet") : t("password.ruleUnmet")}</span>
                    </li>
                )
            })}
        </ul>
    )
}
