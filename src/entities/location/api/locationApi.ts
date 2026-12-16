import { fetchAllPages } from "@/shared/api";
import { env } from "@/shared/config";
import type { City, Country } from "../model/types";

// Only the fields we need from CountryTranslationResponseDto / CityTranslationResponseDto
type CountryTranslationDto = { countryId: string; name: string; isoCode?: string }
type CityTranslationDto = { cityId: string; countryId: string; name: string }

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name)

export async function getCountries(language: string, signal?: AbortSignal): Promise<Country[]> {
    const items = await fetchAllPages<CountryTranslationDto>("/countries/translations", {
        baseURL: env.apiRootUrl,
        params: { language },
        signal,
    })
    return items.map(({ countryId, name, isoCode }) => ({ id: countryId, name, isoCode })).sort(byName)
}

export async function getCities(countryId: string, language: string, signal?: AbortSignal): Promise<City[]> {
    const items = await fetchAllPages<CityTranslationDto>("/cities/translations", {
        baseURL: env.apiRootUrl,
        params: { language, countryId },
        signal,
    })
    return items.map(({ cityId, countryId, name }) => ({ id: cityId, countryId, name })).sort(byName)
}
