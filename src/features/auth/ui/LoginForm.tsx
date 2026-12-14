import {Input, PasswordInput} from "@/shared/ui/Input";
import {useState, type FormEvent} from "react";
import {useTranslation} from "react-i18next";
import {useLocation, useNavigate} from "react-router";
import {Button} from "@/shared/ui/Button";
import {login, LoginError, type LoginErrorKind} from "../api/login";

// Ограничения длины: email по RFC 5321, пароль — как в правилах бэкенда (8–72)
const EMAIL_MAX_LENGTH = 254
const PASSWORD_MAX_LENGTH = 72

type LoginFormProps = {
    error?: LoginErrorKind | null
    onErrorChange?: (error: LoginErrorKind | null) => void
}

export function LoginForm({ error = null, onErrorChange }: LoginFormProps) {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { t } = useTranslation('auth');
    const navigate = useNavigate()
    // PrivateRoute passes the page the visitor asked for; only same-site paths are followed
    const from = (useLocation().state as { from?: unknown } | null)?.from
    const target = typeof from === "string" && from.startsWith("/") && !from.startsWith("//") ? from : "/"

    // Красная рамка у полей — только когда ошибка в самих данных
    const invalid = error === "invalidCredentials"

    // Как только человек начинает исправлять данные, ошибка уходит
    const clearError = () => {
        if (error) onErrorChange?.(null)
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (isSubmitting) return
        setIsSubmitting(true)
        try {
            await login({ email, password })
            onErrorChange?.(null)
            setPassword("")
            navigate(target, { replace: true })
        } catch (err) {
            onErrorChange?.(err instanceof LoginError ? err.kind : "unknown")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form className={"w-full flex flex-col gap-4"} onSubmit={handleSubmit}>
            <Input
                label={t("email")}
                type={"email"}
                placeholder={"you@example.com"}
                value={email}
                onChange={(e) => {
                    setEmail(e.target.value)
                    clearError()
                }}
                autoComplete="email"
                maxLength={EMAIL_MAX_LENGTH}
                aria-invalid={invalid}
                required
            />

            <PasswordInput
                label={t("password")}
                placeholder={t("passwordPlaceholder")}
                value={password}
                forgottenPasswordText={t("forgotPassword")}
                forgottenPasswordLink={"/forgot-password"}
                onChange={(e) => {
                    setPassword(e.target.value)
                    clearError()
                }}
                autoComplete="current-password"
                maxLength={PASSWORD_MAX_LENGTH}
                aria-invalid={invalid}
                required
            />

            <Button
                type="submit"
                fit={"full"}
                size={"lg"}
                className={"mt-2"}
                disabled={isSubmitting}
                aria-busy={isSubmitting}
            >
                {t("login")}
            </Button>
        </form>
    )
}
