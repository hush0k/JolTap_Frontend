import axios from "axios";
import { apiClient, tokenStorage, type TokenResponse } from "@/shared/api";

export type LoginCredentials = {
    email: string
    password: string
}

// "google": the Google sign-in did not work
export type LoginErrorKind = "invalidCredentials" | "network" | "unknown" | "google"

export class LoginError extends Error {
    readonly kind: LoginErrorKind

    constructor(kind: LoginErrorKind) {
        super(kind)
        this.name = "LoginError"
        this.kind = kind
    }
}

// Ответы, которые означают «неверный логин или пароль»
const INVALID_CREDENTIALS_STATUSES = [400, 401, 403, 404]

export async function login({ email, password }: LoginCredentials): Promise<void> {
    try {
        // Бэкенд принимает логин в поле username — туда идёт email
        const { data } = await apiClient.post<TokenResponse>("/auth/login", {
            username: email.trim(),
            password,
        })
        tokenStorage.set(data)
    } catch (error) {
        throw toLoginError(error)
    }
}

export function toLoginError(error: unknown): LoginError {
    if (!axios.isAxiosError(error)) return new LoginError("unknown")
    if (!error.response) return new LoginError("network")
    if (INVALID_CREDENTIALS_STATUSES.includes(error.response.status)) {
        return new LoginError("invalidCredentials")
    }
    return new LoginError("unknown")
}
