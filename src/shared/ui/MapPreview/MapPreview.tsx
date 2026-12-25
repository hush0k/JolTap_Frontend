import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Compass, Minus, Plus } from "lucide-react";
import { useOnline } from "../../lib/useOnline";
import { Button } from "../Button";
import { IconButton } from "../IconButton";
import { MAP_ZOOM_LEVELS } from "./helpers/zoomLevels";
import { hasMapKey } from "./helpers/mapKey";
import { MapLibreRouteMap } from "./layers/MapLibreRouteMap";
import { SvgRouteMap } from "./layers/SvgRouteMap";

export type MapPoint = {
    id: string
    // Already translated label
    label: string
    lat: number
    lng: number
    kind?: string
}

export type MapSegment = {
    fromId: string
    toId: string
    // Already formatted, e.g. "120 km"
    distanceLabel: string
}

export type MapPreviewProps = {
    points: MapPoint[]
    segments?: MapSegment[]
    // Controlled zoom level, one of MAP_ZOOM_LEVELS
    zoom?: number
    onZoomChange?: (zoom: number) => void
    // Shows the "open on the big map" button
    onOpen?: () => void
    // Already translated description of the map
    ariaLabel: string
    className?: string
}

const nearestLevelIndex = (zoom: number) =>
    MAP_ZOOM_LEVELS.reduce((best, level, i) => (Math.abs(level - zoom) < Math.abs(MAP_ZOOM_LEVELS[best] - zoom) ? i : best), 0)

export function MapPreview({ points, segments = [], zoom = 1, onZoomChange, onOpen, ariaLabel, className = "" }: MapPreviewProps) {
    const { t } = useTranslation("common")
    const [tilesFailed, setTilesFailed] = useState(false)
    // No tiles without a network: draw the route scheme
    const online = useOnline()
    const levelIndex = nearestLevelIndex(zoom)
    const scale = MAP_ZOOM_LEVELS[levelIndex]

    const zoomTo = (index: number) => onZoomChange?.(MAP_ZOOM_LEVELS[index])
    const zoomButton = "bg-card shadow-card"

    return (
        <div className={`flex flex-col gap-3 ${className}`}>
            <div className="relative isolate h-[250px] w-full overflow-hidden rounded-md bg-surface-soft">
                {tilesFailed || !hasMapKey || !online ? (
                    <SvgRouteMap points={points} segments={segments} scale={scale} ariaLabel={ariaLabel} />
                ) : (
                    <MapLibreRouteMap
                        points={points}
                        segments={segments}
                        levelIndex={levelIndex}
                        startLabel={t("ui.start")}
                        finishLabel={t("ui.finish")}
                        ariaLabel={ariaLabel}
                        onFail={() => setTilesFailed(true)}
                    />
                )}
                <Compass aria-hidden="true" className="absolute left-3 top-3 z-[1000] size-6 text-ink-muted" />
                <div className="absolute right-3 top-3 z-[1000] flex flex-col gap-2">
                    <IconButton
                        icon={Plus}
                        variant="bordered"
                        aria-label={t("ui.mapZoomIn")}
                        disabled={!onZoomChange || levelIndex >= MAP_ZOOM_LEVELS.length - 1}
                        onClick={() => zoomTo(levelIndex + 1)}
                        className={zoomButton}
                    />
                    <IconButton
                        icon={Minus}
                        variant="bordered"
                        aria-label={t("ui.mapZoomOut")}
                        disabled={!onZoomChange || levelIndex <= 0}
                        onClick={() => zoomTo(levelIndex - 1)}
                        className={zoomButton}
                    />
                </div>
            </div>
            {onOpen && (
                <Button variant="outline" fit="full" onClick={onOpen} className="h-11!">
                    {t("ui.mapOpenBig")}
                </Button>
            )}
        </div>
    )
}
