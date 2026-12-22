import { useTranslation } from 'react-i18next'
import { Link } from "react-router";
import { useState } from "react";
import { GoogleLoginButton, LoginErrorAlert, LoginForm, type LoginErrorKind } from "@/features/auth";
import { env } from "@/shared/config";
import { AuthIllustration } from "@/shared/ui/AuthIllustration";

export function LoginPage() {
    const { t } = useTranslation('login')
    const [error, setError] = useState<LoginErrorKind | null>(null)
    // Последний вид ошибки держим, пока алерт плавно исчезает, чтобы текст не сменился посреди анимации
    const [shownKind, setShownKind] = useState<LoginErrorKind>("invalidCredentials")
    const hasError = error !== null

    const handleErrorChange = (next: LoginErrorKind | null) => {
        if (next) setShownKind(next)
        setError(next)
    }

    // Плавная смена подзаголовка и ошибки: прозрачность + лёгкий сдвиг
    const fade = "transition-[opacity,translate,visibility] duration-300 ease-out motion-reduce:transition-none"
    const shownState = "visible opacity-100 translate-y-0"
    const hiddenState = "invisible opacity-0 -translate-y-1"

    return (
        <div className="min-h-dvh bg-canvas text-ink lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:p-8">
            <AuthIllustration className="hidden lg:block lg:aspect-[944/1132] lg:h-[80dvh] lg:max-h-[860px] lg:max-w-full lg:justify-self-end" />

            <main className="flex min-h-dvh flex-col px-5 pt-16 pb-6 lg:min-h-0 md:px-0 md:py-8">
                <div className="mx-auto flex w-full max-w-md flex-1 flex-col md:justify-center">
                    <p className="text-title font-semibold">JolTap</p>

                    <div className="mt-10 space-y-3 md:mt-12">
                        <h1 className="text-display lg:text-display-xl">
                            {t('welcomeBack')}
                        </h1>
                        {/* Подзаголовок и ошибка лежат в одной ячейке сетки: её высота — по большему из них,
                            поэтому при появлении ошибки форма ниже не сдвигается */}
                        <div className="grid">
                            <p
                                className={`col-start-1 row-start-1 text-body-lg text-ink-muted ${fade} ${hasError ? hiddenState : shownState}`}
                                aria-hidden={hasError}
                            >
                                {t('welcomeParagraph')}
                            </p>
                            <LoginErrorAlert
                                kind={shownKind}
                                className={`col-start-1 row-start-1 self-start ${fade} ${hasError ? shownState : hiddenState}`}
                                aria-hidden={!hasError}
                            />
                        </div>
                    </div>

                    <div className="mt-10">
                        <LoginForm error={error} onErrorChange={handleErrorChange} />
                        {env.googleClientId && (
                            <>
                                <p className="my-6 flex items-center gap-3 text-body-sm text-ink-muted before:h-px before:flex-1 before:bg-hairline after:h-px after:flex-1 after:bg-hairline">
                                    {t('or')}
                                </p>
                                <GoogleLoginButton onErrorChange={handleErrorChange} />
                            </>
                        )}
                    </div>

                    <p className="mt-auto pt-10 text-center md:mt-8 md:pt-0">
                        {t('signInText')}{' '}
                        <Link to="/register" className="font-semibold text-primary">
                            {t('signInLink')}
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    )
}
