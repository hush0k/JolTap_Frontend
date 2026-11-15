import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "./limits"

export type PasswordRuleId = "length" | "case" | "digit" | "special"

type PasswordRule = {
    id: PasswordRuleId
    test: (password: string) => boolean
}

// Порядок правил = порядок в чек-листе
export const passwordRules: PasswordRule[] = [
    { id: "length", test: (p) => p.length >= PASSWORD_MIN_LENGTH && p.length <= PASSWORD_MAX_LENGTH },
    // Бэкенд проверяет буквы только латиницей: кириллица не засчитывается
    { id: "case", test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
    { id: "digit", test: (p) => /\d/.test(p) },
    { id: "special", test: (p) => /[^\p{L}\d\s]/u.test(p) },
]

export function isPasswordValid(password: string) {
    return passwordRules.every((rule) => rule.test(password))
}
