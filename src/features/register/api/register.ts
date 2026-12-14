import axios from "axios";
import { apiClient, tokenStorage, type ApiErrorResponse, type TokenResponse } from "@/shared/api";
import { env } from "@/shared/config";
import type { RegisterData } from "../model/types";

// Тело запроса POST /auth/register (RegisterDataDto в OpenAPI)
type RegisterRequest = {
    email: string
    password: string
    confirmPassword: string
    nickname?: string
    firstName?: string
    lastName?: string
    // ГГГГ-ММ-ДД
    dateOfBirth?: string
    // UUID
    countryId?: string
    cityId?: string
}

export type RegisterErrorKind = "emailTaken" | "nicknameTaken" | "invalid" | "network" | "unknown"

export class RegisterError extends Error {
    readonly kind: RegisterErrorKind

    constructor(kind: RegisterErrorKind) {
        super(kind)
        this.name = "RegisterError"
        this.kind = kind
    }
}

// Пустые необязательные поля не отправляем: у бэкенда для них минимальная длина 2
const optional = (value: string) => value.trim() || undefined

// Id — UUID-строка; пустая строка — не выбрано
const optionalId = (value: string) => value || undefined

// ДД.ММ.ГГГГ → ГГГГ-ММ-ДД; дата уже проверена на первом шаге
function toIsoDate(value: string) {
    const [day, month, year] = value.split(".")
    return value ? `${year}-${month}-${day}` : undefined
}

export type RegisterResult = {
    // Вход выполнен (нужен, чтобы загрузить аватар): дальше можно сразу на главную
    signedIn: boolean
}

// PUT /api/users/me/avatar требует вход, а регистрация токенов не выдаёт:
// входим теми же данными и загружаем файл. Сбой не отменяет регистрацию, фото можно добавить позже.
async function uploadAvatar(file: File, email: string, password: string): Promise<boolean> {
    try {
        const { data } = await apiClient.post<TokenResponse>("/auth/login", { username: email, password })
        tokenStorage.set(data)
    } catch {
        return false
    }
    try {
        const body = new FormData()
        body.append("file", file)
        await apiClient.put("/users/me/avatar", body, {
            baseURL: env.apiRootUrl,
            // Let the browser set the multipart boundary
            headers: { "Content-Type": undefined },
            timeout: 120_000,
        })
    } catch {
        // аватар не загрузился, но вход уже выполнен
    }
    return true
}

export async function register(data: RegisterData): Promise<RegisterResult> {
    const body: RegisterRequest = {
        email: data.email.trim(),
        password: data.password,
        confirmPassword: data.password,
        nickname: optional(data.nickname),
        firstName: optional(data.firstName),
        lastName: optional(data.lastName),
        dateOfBirth: toIsoDate(data.birthDate),
        countryId: optionalId(data.country),
        cityId: optionalId(data.city),
    }

    try {
        await apiClient.post("/auth/register", body)
    } catch (error) {
        throw toRegisterError(error)
    }
    const signedIn = data.photo ? await uploadAvatar(data.photo.file, body.email, data.password) : false
    return { signedIn }
}

// Бэкенд отвечает 400 и на занятые email/ник — отличаем их по коду, а не по статусу
const takenCodes: Record<string, RegisterErrorKind> = {
    EMAIL_ALREADY_EXISTS: "emailTaken",
    NICKNAME_ALREADY_EXISTS: "nicknameTaken",
}

function toRegisterError(error: unknown): RegisterError {
    if (!axios.isAxiosError<ApiErrorResponse>(error)) return new RegisterError("unknown")
    if (!error.response) return new RegisterError("network")

    const { status, data } = error.response
    const taken = data?.code ? takenCodes[data.code] : undefined
    if (taken) return new RegisterError(taken)
    if (status === 400) return new RegisterError("invalid")
    return new RegisterError("unknown")
}
