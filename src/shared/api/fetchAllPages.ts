import type { AxiosRequestConfig } from "axios";
import { apiClient } from "./client";
import type { PageResponse } from "./types";

// Бэкенд отдаёт не больше 100 элементов за запрос
const MAX_PAGE_SIZE = 100

// Загружает все страницы списка: первую, а затем остальные параллельно
export async function fetchAllPages<T>(url: string, config: AxiosRequestConfig = {}): Promise<T[]> {
    const load = (page: number) =>
        apiClient
            .get<PageResponse<T>>(url, { ...config, params: { ...config.params, page, size: MAX_PAGE_SIZE } })
            .then((response) => response.data)

    const first = await load(0)
    const rest = await Promise.all(
        Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, index) => load(index + 1)),
    )
    return [first, ...rest].flatMap((page) => page.content)
}
