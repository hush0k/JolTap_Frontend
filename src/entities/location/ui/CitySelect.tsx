import { useTranslation } from "react-i18next";
import { defaultLanguage, type Language, supportedLanguages } from "@/shared/config";
import { Select } from "@/shared/ui/Select";
import { useCities } from "../api/useLocations";

type CitySelectProps = {
    label: string
    // Cities of this country are offered; empty = the select is disabled
    countryId: string
    value: string
    onChange: (cityId: string) => void
}

const isLanguage = (value: string | undefined): value is Language =>
    supportedLanguages.some((language) => language === value)

export function CitySelect({ label, countryId, value, onChange }: CitySelectProps) {
    const { t, i18n } = useTranslation("location")
    const language = isLanguage(i18n.resolvedLanguage) ? i18n.resolvedLanguage : defaultLanguage
    const cities = useCities(countryId, language)

    const placeholder = !countryId ? t("location.cityDisabled") : cities.isPending ? t("location.loading") : t("location.choose")

    return (
        <Select
            label={label}
            placeholder={placeholder}
            options={(cities.data ?? []).map((city) => ({ value: city.id, label: city.name }))}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={!cities.isSuccess || cities.data.length === 0}
        />
    )
}
