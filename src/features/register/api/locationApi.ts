import { fetchAllPages } from "@/shared/api";
import { env } from "@/shared/config";
import type { City, Country } from "../model/locationTypes";

// CountryTranslationResponseDto и CityTranslationResponseDto в OpenAPI, только нужные поля
type CountryTranslationDto = { countryId: number; name: string }
type CityTranslationDto = { cityId: number; countryId: number; name: string }

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name)

export async function getCountries(language: string, signal?: AbortSignal): Promise<Country[]> {
    const items = await fetchAllPages<CountryTranslationDto>("/countries/translations", {
        baseURL: env.apiRootUrl,
        params: { language },
        signal,
    })
    return items.map(({ countryId, name }) => ({ id: countryId, name })).sort(byName)
}

export async function getCities(countryId: number, language: string, signal?: AbortSignal): Promise<City[]> {
    const items = await fetchAllPages<CityTranslationDto>("/cities/translations", {
        baseURL: env.apiRootUrl,
        params: { language, countryId },
        signal,
    })
    return items.map(({ cityId, countryId, name }) => ({ id: cityId, countryId, name })).sort(byName)
}
