import { useQuery } from "@tanstack/react-query";
import { getCities, getCountries } from "./locationApi";

const DAY = 24 * 60 * 60 * 1000

export function useCountries(language: string) {
    return useQuery({
        queryKey: ["location", "countries", language],
        queryFn: ({ signal }) => getCountries(language, signal),
        staleTime: DAY,
    })
}

// Cities of the chosen country only; without a country the query stays idle
export function useCities(countryId: string, language: string) {
    return useQuery({
        queryKey: ["location", "cities", countryId, language],
        queryFn: ({ signal }) => getCities(countryId, language, signal),
        enabled: Boolean(countryId),
        staleTime: DAY,
    })
}
