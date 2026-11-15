import { useTranslation } from "react-i18next";
import { Alert } from "@/shared/ui/Alert";
import type { LoginErrorKind } from "../api/login";

type LoginErrorAlertProps = {
    kind: LoginErrorKind
    className?: string
    'aria-hidden'?: boolean
}

export function LoginErrorAlert({ kind, className, 'aria-hidden': ariaHidden }: LoginErrorAlertProps) {
    const { t } = useTranslation('auth')

    return (
        <Alert
            title={t(`errors.${kind}.title`)}
            text={t(`errors.${kind}.text`)}
            className={className}
            aria-hidden={ariaHidden}
        />
    )
}
