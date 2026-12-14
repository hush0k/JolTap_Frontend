import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { hasMapKey } from "@/shared/config";
import { FieldError } from "@/shared/ui/Field";
import { IconButton } from "@/shared/ui/IconButton";
import { MapPicker } from "@/shared/ui/MapPicker";
import { findPlaceName } from "../api/places";
import type { Place } from "../api/places";
import { coordinatesName, movePoint, newPoint } from "../model/path";
import type { PathPoint } from "../model/types";
import { PlaceSearch } from "./PlaceSearch";

type PathEditorProps = {
    value: PathPoint[]
    onChange: (value: PathPoint[]) => void
    error?: string
}

// Route points chosen by searching a place or clicking the map; coordinates are never typed
export function PathEditor({ value, onChange, error }: PathEditorProps) {
    const { t, i18n } = useTranslation("createRoute")

    // Place names arrive after the click, so they are applied to the latest list, not the one of the click
    const latest = useRef({ value, onChange })
    useEffect(() => {
        latest.current = { value, onChange }
    })

    const applyName = (id: string, lat: number, lng: number) => {
        findPlaceName(lat, lng, i18n.language).then(
            (name) => {
                const { value: list, onChange: change } = latest.current
                if (name) change(list.map((p) => (p.id === id ? { ...p, name } : p)))
            },
            () => {},
        )
    }

    const addFromSearch = (place: Place) => onChange([...value, newPoint(place.lat, place.lng, place.name)])

    // The point appears at once with its coordinates as a name; the real name replaces it when found
    const addFromMap = (lat: number, lng: number) => {
        const point = newPoint(lat, lng)
        onChange([...value, point])
        applyName(point.id, lat, lng)
    }

    const moveTo = (id: string, lat: number, lng: number) => {
        onChange(value.map((p) => (p.id === id ? { ...p, lat, lng, name: coordinatesName(lat, lng) } : p)))
        applyName(id, lat, lng)
    }

    return (
        <fieldset className={"flex flex-col gap-3"}>
            <legend className={"text-body-sm font-semibold"}>{t("createRoute.path.title")}</legend>
            <p className={"text-body-sm text-ink-muted"}>{t("createRoute.path.hint")}</p>

            {hasMapKey ? (
                <>
                    <PlaceSearch onSelect={addFromSearch} />
                    <MapPicker
                        points={value.map((p) => ({ id: p.id, label: p.name, lat: p.lat, lng: p.lng }))}
                        onPick={addFromMap}
                        onMove={moveTo}
                        ariaLabel={t("createRoute.path.mapLabel")}
                    />
                </>
            ) : (
                <p className={"text-body-sm text-ink-muted"}>{t("createRoute.path.noMap")}</p>
            )}

            {value.length > 0 && (
                <ol className={"flex flex-col gap-2"}>
                    {value.map((point, index) => (
                        <li key={point.id} className={"flex items-center gap-2 rounded-md border border-hairline px-3 py-1"}>
                            <span aria-hidden className={"flex size-7 shrink-0 items-center justify-center rounded-pill bg-active-bg font-mono text-badge font-semibold text-active-ink"}>
                                {index + 1}
                            </span>
                            <span className={"min-w-0 flex-1 truncate text-body-sm text-ink"}>{point.name}</span>
                            <IconButton
                                icon={ArrowUp}
                                variant={"text"}
                                aria-label={t("createRoute.path.moveUp", { n: index + 1 })}
                                disabled={index === 0}
                                onClick={() => onChange(movePoint(value, point.id, -1))}
                            />
                            <IconButton
                                icon={ArrowDown}
                                variant={"text"}
                                aria-label={t("createRoute.path.moveDown", { n: index + 1 })}
                                disabled={index === value.length - 1}
                                onClick={() => onChange(movePoint(value, point.id, 1))}
                            />
                            <IconButton
                                icon={Trash2}
                                variant={"text"}
                                aria-label={t("createRoute.path.remove", { n: index + 1 })}
                                onClick={() => onChange(value.filter((p) => p.id !== point.id))}
                            />
                        </li>
                    ))}
                </ol>
            )}

            <FieldError message={error} />
        </fieldset>
    )
}
