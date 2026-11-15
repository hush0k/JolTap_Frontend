// Где живут токены:
// - access-токен — только в памяти. Его нет ни в localStorage, ни в cookie, поэтому
//   чужой скрипт не найдёт его в хранилище, а после закрытия вкладки он исчезает.
// - refresh-токен — в sessionStorage, чтобы вход переживал перезагрузку страницы.
//   Это компромисс: надёжнее всего, когда бэкенд кладёт refresh-токен в httpOnly cookie,
//   тогда JavaScript его вообще не видит. Когда бэкенд это поддержит — убрать отсюда.
const REFRESH_KEY = "jt.refresh"

let accessToken: string | null = null

function readRefresh(): string | null {
    try {
        return sessionStorage.getItem(REFRESH_KEY)
    } catch {
        return null
    }
}

export const tokenStorage = {
    getAccess: () => accessToken,
    getRefresh: readRefresh,

    set(tokens: { accessToken: string; refreshToken: string }) {
        accessToken = tokens.accessToken
        try {
            sessionStorage.setItem(REFRESH_KEY, tokens.refreshToken)
        } catch {
            // Хранилище недоступно (приватный режим) — вход проживёт до перезагрузки
        }
    },

    clear() {
        accessToken = null
        try {
            sessionStorage.removeItem(REFRESH_KEY)
        } catch {
            // ничего не делаем
        }
    },

    hasSession: () => accessToken !== null || readRefresh() !== null,
}
