import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { PasswordInput } from "@/shared/ui/Input";
import { RegisterError, type RegisterErrorKind } from "../api/register";
import { PASSWORD_MAX_LENGTH } from "../model/limits";
import { isPasswordValid } from "../model/passwordRules";
import { PasswordChecklist } from "./PasswordChecklist";
import { StepHeading } from "./StepHeading";

// Какой текст показать для каждой ошибки; занятые email и ник страница обрабатывает сама
const errorKeys = {
    emailTaken: "emailTaken",
    nicknameTaken: "nicknameTaken",
    invalid: "invalid",
    network: "network",
    unknown: "failed",
} as const satisfies Record<RegisterErrorKind, string>

type PasswordStepProps = {
    onSubmit: (password: string) => Promise<void>
}

export function PasswordStep({ onSubmit }: PasswordStepProps) {
    const { t } = useTranslation("register")
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<RegisterErrorKind | null>(null)

    const matches = password === confirm
    const canSubmit = isPasswordValid(password) && matches && !isSubmitting
    // Ругаемся на повтор, только когда он уже не короче пароля — не мешаем, пока человек печатает
    const showMismatch = confirm.length > 0 && confirm.length >= password.length && !matches

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!canSubmit) return
        setIsSubmitting(true)
        setError(null)
        try {
            await onSubmit(password)
        } catch (err) {
            setError(err instanceof RegisterError ? err.kind : "unknown")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className={"flex flex-col gap-5 md:gap-6"}>
            <StepHeading title={t("password.title")} subtitle={t("password.subtitle")} />

            {error && (
                <Alert
                    title={t(`password.errors.${errorKeys[error]}.title`)}
                    text={t(`password.errors.${errorKeys[error]}.text`)}
                />
            )}

            <form className={"flex w-full flex-col gap-3 md:gap-4"} onSubmit={handleSubmit}>
                <PasswordInput
                    label={t("password.password")}
                    badge={t("required")}
                    placeholder={t("password.passwordPlaceholder")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    maxLength={PASSWORD_MAX_LENGTH}
                    autoComplete="new-password"
                    required
                />

                <PasswordChecklist password={password} />

                <PasswordInput
                    label={t("password.confirm")}
                    badge={t("required")}
                    placeholder={t("password.confirmPlaceholder")}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    maxLength={PASSWORD_MAX_LENGTH}
                    autoComplete="new-password"
                    required
                    error={showMismatch ? t("password.mismatch") : undefined}
                />

                <div className={"mt-2 flex flex-col gap-3"}>
                    <Button type={"submit"} fit={"full"} size={"lg"} disabled={!canSubmit}>
                        {isSubmitting ? t("password.submitting") : t("password.submit")}
                    </Button>
                    {!canSubmit && !isSubmitting && (
                        <p className={"text-center text-body-sm text-ink-muted"}>{t("password.hint")}</p>
                    )}
                </div>
            </form>
        </div>
    )
}
