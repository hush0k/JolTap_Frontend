import { useEffect, useState } from "react";
import { getCities, getCountries } from "../api/locationApi";

export type LoadState<T> = {
    status: "idle" | "loading" | "success" | "error"
    data: T[]
}

// Загружает список и перезагружает его при смене ключа (языка, страны).
// Ответ на устаревший запрос отбрасывается.
function useLoad<T>(load: ((signal: AbortSignal) => Promise<T[]>) | null, key: string): LoadState<T> {
    const [state, setState] = useState<{ key: string; value: LoadState<T> }>({ key: "", value: { status: "idle", data: [] } })

    useEffect(() => {
        if (!load) return
        const controller = new AbortController()
        load(controller.signal)
            .then((data) => setState({ key, value: { status: "success", data } }))
            .catch(() => {
                if (!controller.signal.aborted) setState({ key, value: { status: "error", data: [] } })
            })
        return () => controller.abort()
        // load пересоздаётся на каждый рендер, а меняется вместе с key
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key])

    if (!load) return { status: "idle", data: [] }
    return state.key === key ? state.value : { status: "loading", data: [] }
}

export function useCountries(language: string) {
    return useLoad((signal) => getCountries(language, signal), language)
}

// Города только выбранной страны; без страны список пустой
export function useCities(countryId: number | null, language: string) {
    return useLoad(
        countryId === null ? null : (signal) => getCities(countryId, language, signal),
        `${countryId}:${language}`,
    )
}
