import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { searchPlaces } from "./places"

const DEBOUNCE_MS = 300
const MIN_LENGTH = 2

// Suggestions for the text being typed; waits for a pause in typing
export function usePlaceSearch(text: string, language: string) {
    const [query, setQuery] = useState("")
    useEffect(() => {
        const timer = setTimeout(() => setQuery(text.trim()), DEBOUNCE_MS)
        return () => clearTimeout(timer)
    }, [text])
    const enabled = query.length >= MIN_LENGTH
    const { data, isFetching, isError } = useQuery({
        queryKey: ["places", query, language],
        queryFn: ({ signal }) => searchPlaces(query, language, signal),
        enabled,
        staleTime: 5 * 60_000,
    })
    return { places: enabled ? (data ?? []) : [], isLoading: enabled && isFetching, isError, searched: enabled }
}
