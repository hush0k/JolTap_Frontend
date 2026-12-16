// Ids are UUID strings (CountryTranslationResponseDto / CityTranslationResponseDto in OpenAPI)
// isoCode is the two-letter code (KZ); absent in mocks
export type Country = { id: string; name: string; isoCode?: string }
export type City = { id: string; countryId: string; name: string }
