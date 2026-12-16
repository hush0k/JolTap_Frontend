import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { MapPin } from "lucide-react";
import { usePlaceSearch } from "@/shared/api";
import type { Place } from "@/shared/api";
import { Input } from "@/shared/ui/Input";

export type PlaceInputProps = {
    label: string
    placeholder?: string
    optional?: boolean
    // Already translated error text
    error?: string
    // false: no reserved row for the error message
    reserveHint?: boolean
    value: string
    // The text changed by typing; a previously picked place no longer matches it
    onTextChange: (text: string) => void
    // A suggestion was picked: its name and coordinates
    onSelect: (place: Place) => void
}

// Text field that suggests real places while typing; picking one gives the name and coordinates
export function PlaceInput({ label, placeholder, optional, error, reserveHint, value, onTextChange, onSelect }: PlaceInputProps) {
    const { t, i18n } = useTranslation("common")
    const listId = useId()
    // Suggestions are shown only for text the user typed, not for the name of a picked place
    const [typed, setTyped] = useState("")
    const { places, isLoading, isError, searched } = usePlaceSearch(typed, i18n.language)

    const pick = (place: Place) => {
        setTyped("")
        onSelect(place)
    }
    const status = isError ? t("place.searchError") : isLoading ? t("place.searching") : searched && places.length === 0 ? t("place.nothingFound") : null

    return (
        <div className={"relative"}>
            <Input
                label={label}
                placeholder={placeholder}
                optional={optional}
                startIcon={MapPin}
                value={value}
                error={error}
                reserveHint={reserveHint}
                autoComplete={"off"}
                aria-controls={listId}
                onChange={(e) => {
                    setTyped(e.target.value)
                    onTextChange(e.target.value)
                }}
            />
            {typed.trim() && (places.length > 0 || status) && (
                <ul id={listId} className={"absolute inset-x-0 z-10 mt-1 flex flex-col overflow-hidden rounded-md border border-hairline bg-card shadow-raised"}>
                    {places.map((place) => (
                        <li key={place.id}>
                            <button
                                type={"button"}
                                onClick={() => pick(place)}
                                className={"flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-body-sm text-ink hover:bg-surface-soft"}
                            >
                                <MapPin aria-hidden size={16} className={"shrink-0 text-ink-muted"} />
                                {place.name}
                            </button>
                        </li>
                    ))}
                    {places.length === 0 && status && <li className={"px-3 py-2 text-body-sm text-ink-muted"}>{status}</li>}
                </ul>
            )}
        </div>
    )
}
