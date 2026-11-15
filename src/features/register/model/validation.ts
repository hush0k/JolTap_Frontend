// Простая проверка формы адреса; окончательно email проверит бэкенд
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isEmailValid(email: string) {
    return EMAIL_PATTERN.test(email.trim())
}

import { NAME_MIN_LENGTH } from "./limits"

// Необязательное текстовое поле: пустое или не короче минимума
export function isOptionalNameValid(value: string) {
    const length = value.trim().length
    return length === 0 || length >= NAME_MIN_LENGTH
}

// Дата рождения необязательна; если введена — должна быть настоящей датой в прошлом
export function isBirthDateValid(value: string) {
    if (!value) return true
    const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)
    if (!match) return false
    const [, d, m, y] = match.map(Number)
    const date = new Date(y, m - 1, d)
    const isReal = date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
    return isReal && y >= 1900 && date <= new Date()
}

// Никнейм: латиница, цифры, точка и подчёркивание; «@» и пробелы убираем
export function normalizeNickname(value: string) {
    return value.replace(/[^a-zA-Z0-9._]/g, "").toLowerCase()
}
