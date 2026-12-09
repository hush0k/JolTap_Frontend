import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { LocationFields } from "@/entities/location";
import { Button } from "@/shared/ui/Button";
import { DatePicker } from "@/shared/ui/DatePicker";
import { Input } from "@/shared/ui/Input";
import { EMAIL_MAX_LENGTH, NAME_MAX_LENGTH, NAME_MIN_LENGTH, NICKNAME_MAX_LENGTH } from "../model/limits";
import type { ProfileData } from "../model/types";
import { isBirthDateValid, isEmailValid, isOptionalNameValid, normalizeNickname } from "../model/validation";
import { StepHeading } from "./StepHeading";

type ProfileStepProps = {
    value: ProfileData
    onChange: (value: ProfileData) => void
    onNext: () => void
    // Поле, которое бэкенд отклонил как уже занятое
    takenField?: TakenField | null
}

export type TakenField = "email" | "nickname"

const takenErrorKeys = {
    email: "profile.errors.emailTaken",
    nickname: "profile.errors.nicknameTaken",
} as const satisfies Record<TakenField, string>

type ProfileErrors = Partial<Record<"nickname" | "firstName" | "lastName" | "email" | "birthDate", string>>
const nameFields = ["nickname", "firstName", "lastName"] as const

function todayIso() {
    // Local date, not UTC: otherwise today is unavailable for part of the day in UTC+N
    const now = new Date()
    const month = String(now.getMonth() + 1).padStart(2, "0")
    const day = String(now.getDate()).padStart(2, "0")
    return `${now.getFullYear()}-${month}-${day}`
}

export function ProfileStep({ value, onChange, onNext, takenField = null }: ProfileStepProps) {
    const { t } = useTranslation("register")
    const [errors, setErrors] = useState<ProfileErrors>(() =>
        takenField ? { [takenField]: t(takenErrorKeys[takenField]) } : {},
    )

    // Правка поля убирает его ошибку
    const update = <K extends keyof ProfileData>(key: K, next: ProfileData[K]) => {
        onChange({ ...value, [key]: next })
        if (key in errors) setErrors((prev) => ({ ...prev, [key]: undefined }))
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const nextErrors: ProfileErrors = {}
        for (const field of nameFields) {
            if (!isOptionalNameValid(value[field])) {
                nextErrors[field] = t("profile.errors.tooShort", { count: NAME_MIN_LENGTH })
            }
        }
        if (!value.email.trim()) nextErrors.email = t("profile.errors.emailRequired")
        else if (!isEmailValid(value.email)) nextErrors.email = t("profile.errors.emailInvalid")
        if (!isBirthDateValid(value.birthDate)) nextErrors.birthDate = t("profile.errors.birthDateInvalid")

        setErrors(nextErrors)
        if (Object.keys(nextErrors).length === 0) onNext()
    }

    return (
        <div className={"flex flex-col gap-4 md:gap-6"}>
            <StepHeading title={t("profile.title")} subtitle={t("profile.subtitle")} />

            <form className={"flex w-full flex-col gap-3 md:gap-4"} onSubmit={handleSubmit} noValidate>
                {/* Поля идут парами, чтобы форма была компактной */}
                <div className={"grid grid-cols-2 gap-3"}>
                    <Input
                        label={t("profile.nickname")}
                        prefix="@"
                        placeholder={"aknur.travels"}
                        value={value.nickname}
                        onChange={(e) => update("nickname", normalizeNickname(e.target.value))}
                        maxLength={NICKNAME_MAX_LENGTH}
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        error={errors.nickname}
                    />
                    <DatePicker
                        label={t("profile.birthDate")}
                        value={value.birthDate}
                        onValueChange={(next) => update("birthDate", next)}
                        max={todayIso()}
                        min={"1900-01-01"}
                        error={errors.birthDate}
                        autoComplete="bday"
                    />
                </div>

                <div className={"grid grid-cols-2 gap-3"}>
                    <Input
                        label={t("profile.firstName")}
                        value={value.firstName}
                        onChange={(e) => update("firstName", e.target.value)}
                        maxLength={NAME_MAX_LENGTH}
                        autoComplete="given-name"
                        error={errors.firstName}
                    />
                    <Input
                        label={t("profile.lastName")}
                        value={value.lastName}
                        onChange={(e) => update("lastName", e.target.value)}
                        maxLength={NAME_MAX_LENGTH}
                        autoComplete="family-name"
                        error={errors.lastName}
                    />
                </div>

                <LocationFields
                    optional
                    country={value.country}
                    city={value.city}
                    onChange={(location) => onChange({ ...value, ...location })}
                />

                <Input
                    label={t("profile.email")}
                    badge={t("required")}
                    type={"email"}
                    placeholder={"you@example.com"}
                    value={value.email}
                    onChange={(e) => update("email", e.target.value)}
                    maxLength={EMAIL_MAX_LENGTH}
                    autoComplete="email"
                    required
                    error={errors.email}
                />

                {/* On mobile the button sticks to the screen bottom so it stays visible without scrolling */}
                <div className={"sticky bottom-0 -mx-5 bg-canvas px-5 pt-2 pb-4 md:static md:mx-0 md:px-0 md:pb-0"}>
                    <Button type={"submit"} fit={"full"} size={"lg"}>
                        {t("next")}
                    </Button>
                </div>
            </form>
        </div>
    )
}
