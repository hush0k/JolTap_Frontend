import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { GoogleLoginButton, LoginErrorAlert, type LoginErrorKind } from "@/features/auth";
import {
    PasswordStep,
    PhotoStep,
    ProfileStep,
    emptyProfile,
    register,
    RegisterError,
    type PhotoData,
    type RegisterErrorKind,
    type RegisterResult,
    type ProfileData,
    type TakenField,
} from "@/features/register";
import { userKeys } from "@/entities/user";
import { env } from "@/shared/config";
import { AuthIllustration } from "@/shared/ui/AuthIllustration";
import { LoginPrompt } from "./LoginPrompt";
import { StepHeader } from "./StepHeader";
import { TopBar } from "./TopBar";

const steps = ["profile", "photo", "password"] as const
type Step = 1 | 2 | 3

const takenFields: Partial<Record<RegisterErrorKind, TakenField>> = {
    emailTaken: "email",
    nicknameTaken: "nickname",
}

export function RegisterPage() {
    const { t } = useTranslation("registerPage")
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [step, setStep] = useState<Step>(1)
    const [profile, setProfile] = useState<ProfileData>(emptyProfile)
    const [photo, setPhoto] = useState<PhotoData | null>(null)
    const [takenField, setTakenField] = useState<TakenField | null>(null)
    const [googleError, setGoogleError] = useState<LoginErrorKind | null>(null)

    const goTo = (next: Step) => {
        setStep(next)
        window.scrollTo({ top: 0 })
    }

    // С первого шага «назад» ведёт на вход
    const handleBack = () => (step === 1 ? navigate("/login") : goTo((step - 1) as Step))

    const handleSubmit = async (password: string) => {
        let result: RegisterResult
        try {
            result = await register({ ...profile, photo, password })
        } catch (error) {
            // Занятые email и ник исправляются на первом шаге — туда и возвращаем
            const taken = error instanceof RegisterError ? takenFields[error.kind] : undefined
            if (taken) {
                setTakenField(taken)
                goTo(1)
                return
            }
            throw error
        }
        // Фото загружается под входом: раз вход уже есть, ведём в приложение.
        // Если фото не загрузилось, ведём в профиль: там сообщение и кнопка «Повторить».
        if (result.avatar === "uploaded") await queryClient.invalidateQueries({ queryKey: userKeys.all })
        const home = result.avatar === "failed" ? "/profile" : "/"
        navigate(result.signedIn ? home : "/login", { replace: true })
    }

    const handleProfileNext = () => {
        setTakenField(null)
        goTo(2)
    }

    return (
        // Высота экрана задаётся один раз на корне, а отступы входят в неё — так страница не вылезает за экран
        <div className="flex min-h-dvh flex-col bg-canvas text-ink lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:p-6">
            <AuthIllustration className="hidden lg:block lg:aspect-[944/1132] lg:h-[calc(100dvh-3rem)] lg:max-h-[860px] lg:max-w-full lg:justify-self-end" />

            <main className="flex flex-1 flex-col px-5 pt-4 pb-5 md:px-0 md:py-8 lg:py-0">
                <div className="mx-auto flex w-full max-w-md flex-1 flex-col md:justify-center">
                    <div className={"hidden lg:block"}>
                        <TopBar showBack={step > 1} onBack={handleBack} />
                    </div>

                    <div className={"lg:mt-6"}>
                        <StepHeader
                            current={step}
                            total={steps.length}
                            stepLabel={t(`steps.${steps[step - 1]}`)}
                            onBack={handleBack}
                        />
                    </div>

                    <div className={"mt-6"}>
                        {step === 1 && (
                            <ProfileStep
                                value={profile}
                                onChange={setProfile}
                                onNext={handleProfileNext}
                                takenField={takenField}
                            />
                        )}
                        {step === 2 && (
                            <PhotoStep value={photo} onChange={setPhoto} onNext={() => goTo(3)} />
                        )}
                        {step === 3 && <PasswordStep onSubmit={handleSubmit} />}
                    </div>

                    {step === 1 && env.googleClientId && (
                        <div className={"mt-6"}>
                            <p className="mb-6 flex items-center gap-3 text-body-sm text-ink-muted before:h-px before:flex-1 before:bg-hairline after:h-px after:flex-1 after:bg-hairline">
                                {t("or")}
                            </p>
                            {googleError && <LoginErrorAlert kind={googleError} className={"mb-4"} />}
                            <GoogleLoginButton onErrorChange={setGoogleError} />
                        </div>
                    )}

                    {step === 1 && (
                        <LoginPrompt className={"mt-auto pt-6 text-center md:mt-6 md:pt-0 lg:hidden"} />
                    )}
                </div>
            </main>
        </div>
    )
}
