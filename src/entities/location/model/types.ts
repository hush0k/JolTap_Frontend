// Ids are UUID strings (CountryTranslationResponseDto / CityTranslationResponseDto in OpenAPI)
export type Country = { id: string; name: string }
export type City = { id: string; countryId: string; name: string }
