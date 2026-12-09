import { useTranslation } from "react-i18next";
import { defaultLanguage, type Language, supportedLanguages } from "@/shared/config";
import { Select } from "@/shared/ui/Select";
import { useCities, useCountries } from "../api/useLocations";

type LocationFieldsProps = {
    // Country and city ids; empty string = not chosen
    country: string
    city: string
    onChange: (value: { country: string; city: string }) => void
    countryError?: string
    cityError?: string
    // Show the "optional" hint in the labels
    optional?: boolean
}

const isLanguage = (value: string | undefined): value is Language =>
    supportedLanguages.some((language) => language === value)

export function LocationFields({ country, city, onChange, countryError, cityError, optional }: LocationFieldsProps) {
    const { t, i18n } = useTranslation("location")
    const language = isLanguage(i18n.resolvedLanguage) ? i18n.resolvedLanguage : defaultLanguage

    const countries = useCountries(language)
    const cities = useCities(country, language)

    const placeholderFor = (state: { isPending: boolean; isError: boolean; data?: unknown[] }) => {
        if (state.isPending) return t("location.loading")
        if (state.isError) return t("location.loadFailed")
        if (state.data?.length === 0) return t("location.noCities")
        return t("location.choose")
    }

    const toOptions = (items: { id: string; name: string }[] = []) =>
        items.map((item) => ({ value: item.id, label: item.name }))

    return (
        <div className={"grid gap-3 sm:grid-cols-2"}>
            <Select
                label={`${t("location.country")}${optional ? "" : " *"}`}
                placeholder={placeholderFor(countries)}
                options={toOptions(countries.data)}
                value={country}
                // A new country means the city is chosen again
                onChange={(e) => onChange({ country: e.target.value, city: "" })}
                disabled={!countries.isSuccess}
                error={countryError}
            />
            <Select
                label={`${t("location.city")}${optional ? "" : " *"}`}
                placeholder={country ? placeholderFor(cities) : t("location.cityDisabled")}
                options={toOptions(cities.data)}
                value={city}
                onChange={(e) => onChange({ country, city: e.target.value })}
                disabled={!cities.isSuccess || cities.data.length === 0}
                error={cityError}
            />
        </div>
    )
}
