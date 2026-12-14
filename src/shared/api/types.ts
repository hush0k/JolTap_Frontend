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

// UserBriefDto: автор поста или маршрута
export type UserBriefDto = {
    id: string
    firstName: string | null
    lastName: string | null
    nickname: string
    avatar: string | null
    rankId: string | null
}

// Страница списка (PageResponse*Dto в OpenAPI)
export type PageResponse<T> = {
    content: T[]
    page: number
    size: number
    totalElements: number
    totalPages: number
}
