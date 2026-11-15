export type TokenResponse = {
    accessToken: string
    refreshToken: string
}

// Формат ошибки бэкенда (ErrorResponse в OpenAPI)
export type ApiErrorResponse = {
    status: number
    code: string
    message: string
    timestamp: string
    path: string
    details: string[]
}

// Страница списка (PageResponse*Dto в OpenAPI)
export type PageResponse<T> = {
    content: T[]
    page: number
    size: number
    totalElements: number
    totalPages: number
}
