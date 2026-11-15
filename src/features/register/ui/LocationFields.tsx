import { useTranslation } from "react-i18next";
import { type LoadState, useCities, useCountries } from "../model/useLocations";
import { defaultLanguage, type Language, supportedLanguages } from "@/shared/config";
import { Select } from "@/shared/ui/Select";

type LocationFieldsProps = {
    // id страны и города строкой; пустая строка — не выбрано
    country: string
    city: string
    onChange: (value: { country: string; city: string }) => void
}

const isLanguage = (value: string | undefined): value is Language =>
    supportedLanguages.some((language) => language === value)

const toOptions = (state: LoadState<{ id: number; name: string }>) =>
    state.data.map((item) => ({ value: String(item.id), label: item.name }))

export function LocationFields({ country, city, onChange }: LocationFieldsProps) {
    const { t, i18n } = useTranslation("register")
    const language = isLanguage(i18n.resolvedLanguage) ? i18n.resolvedLanguage : defaultLanguage

    const countries = useCountries(language)
    const cities = useCities(country ? Number(country) : null, language)

    const placeholderFor = (state: LoadState<unknown>) => {
        if (state.status === "loading") return t("profile.loading")
        if (state.status === "error") return t("profile.loadFailed")
        if (state.status === "success" && state.data.length === 0) return t("profile.noCities")
        return t("profile.choose")
    }

    return (
        <div className={"grid grid-cols-2 gap-3"}>
            <Select
                label={t("profile.country")}
                placeholder={placeholderFor(countries)}
                options={toOptions(countries)}
                value={country}
                // Новая страна — город выбирается заново
                onChange={(e) => onChange({ country: e.target.value, city: "" })}
                disabled={countries.status !== "success"}
            />
            <Select
                label={t("profile.city")}
                placeholder={country ? placeholderFor(cities) : t("profile.cityDisabled")}
                options={toOptions(cities)}
                value={city}
                onChange={(e) => onChange({ country, city: e.target.value })}
                disabled={cities.status !== "success" || cities.data.length === 0}
            />
        </div>
    )
}
