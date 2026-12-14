import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { MapPin, Search } from "lucide-react";
import { Input } from "@/shared/ui/Input";
import { usePlaceSearch } from "../api/usePlaceSearch";
import type { Place } from "../api/places";

type PlaceSearchProps = {
    onSelect: (place: Place) => void
}

// Search field with a list of suggestions; picking one clears the field
export function PlaceSearch({ onSelect }: PlaceSearchProps) {
    const { t, i18n } = useTranslation("createRoute")
    const [text, setText] = useState("")
    const listId = useId()
    const { places, isLoading, isError, searched } = usePlaceSearch(text, i18n.language)

    const pick = (place: Place) => {
        onSelect(place)
        setText("")
    }
    const status = isError ? t("createRoute.path.searchError") : isLoading ? t("createRoute.path.searching") : searched && places.length === 0 ? t("createRoute.path.nothingFound") : null

    return (
        <div className={"relative"}>
            <Input
                label={t("createRoute.path.search")}
                placeholder={t("createRoute.path.searchPlaceholder")}
                startIcon={Search}
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-controls={listId}
                autoComplete={"off"}
                clearable
                onClear={() => setText("")}
            />
            {text.trim() && (places.length > 0 || status) && (
                <ul id={listId} className={"mt-1 flex flex-col overflow-hidden rounded-md border border-hairline bg-card shadow-card"}>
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
