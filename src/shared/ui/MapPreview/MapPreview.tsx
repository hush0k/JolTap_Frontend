import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Compass, Minus, Plus } from "lucide-react";
import { Button } from "../Button";
import { IconButton } from "../IconButton";
import { projectPoints } from "./helpers/projectPoints";
import { CLAMP_BOTTOM, CLAMP_LEFT, CLAMP_RIGHT, CLAMP_TOP, MAP_HEIGHT as HEIGHT, MAP_WIDTH as WIDTH, MARKER_R } from "./helpers/mapLayout"
import { MAP_ZOOM_LEVELS } from "./helpers/zoomLevels";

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

// Fit the route at zoom 1 inside the safe clamp range, so zooming in has room to spread markers
const PADDING = (WIDTH - (CLAMP_RIGHT - CLAMP_LEFT)) / 2

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const nearestLevelIndex = (zoom: number) =>
    MAP_ZOOM_LEVELS.reduce((best, level, i) => (Math.abs(level - zoom) < Math.abs(MAP_ZOOM_LEVELS[best] - zoom) ? i : best), 0)

export function MapPreview({ points, segments = [], zoom = 1, onZoomChange, onOpen, ariaLabel, className = "" }: MapPreviewProps) {
    const { t } = useTranslation("common")
    const levelIndex = nearestLevelIndex(zoom)
    const scale = MAP_ZOOM_LEVELS[levelIndex]

    const projected = useMemo(() => {
        const cx = WIDTH / 2
        const cy = HEIGHT / 2
        return projectPoints(points, { width: WIDTH, height: HEIGHT, padding: PADDING }).map((p) => ({
            id: p.id,
            x: clamp(cx + (p.x - cx) * scale, CLAMP_LEFT, CLAMP_RIGHT),
            y: clamp(cy + (p.y - cy) * scale, CLAMP_TOP, HEIGHT - CLAMP_BOTTOM),
        }))
    }, [points, scale])

    const byId = new Map(projected.map((p) => [p.id, p]))
    const lines = segments.flatMap((s) => {
        const from = byId.get(s.fromId)
        const to = byId.get(s.toId)
        return from && to ? [{ key: `${s.fromId}-${s.toId}`, from, to, label: s.distanceLabel }] : []
    })
    const zoomTo = (index: number) => onZoomChange?.(MAP_ZOOM_LEVELS[index])
    const zoomButton = "bg-card shadow-card"

    return (
        <div className={`flex flex-col gap-3 ${className}`}>
            <div className="relative h-[250px] w-full overflow-hidden rounded-md bg-surface-soft">
                <svg
                    role="img"
                    aria-label={ariaLabel}
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    preserveAspectRatio="xMidYMid meet"
                    className="size-full"
                >
                    <g aria-hidden="true">
                        {lines.map((l) => (
                            <line
                                key={l.key}
                                data-testid="map-segment"
                                x1={l.from.x}
                                y1={l.from.y}
                                x2={l.to.x}
                                y2={l.to.y}
                                strokeWidth={3}
                                strokeLinecap="round"
                                strokeDasharray="6 5"
                                className="stroke-primary"
                            />
                        ))}
                        {lines.map((l) => {
                            const w = l.label.length * 6.5 + 12
                            const mx = (l.from.x + l.to.x) / 2
                            const my = (l.from.y + l.to.y) / 2
                            return (
                                <g key={`${l.key}-label`}>
                                    <rect x={mx - w / 2} y={my - 10} width={w} height={20} rx={6} className="fill-card stroke-hairline" />
                                    <text x={mx} y={my + 4} textAnchor="middle" fontSize={11} className="fill-ink font-mono">
                                        {l.label}
                                    </text>
                                </g>
                            )
                        })}
                    </g>
                    {points.map((point, i) => {
                        const p = byId.get(point.id)
                        if (!p) return null
                        const tag = i === 0 ? t("ui.start") : i === points.length - 1 ? t("ui.finish") : null
                        return (
                            <g key={point.id} data-kind={point.kind}>
                                <title>{point.label}</title>
                                <circle cx={p.x} cy={p.y} r={MARKER_R} className="fill-primary stroke-card" strokeWidth={2} />
                                <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={12} fontWeight={600} className="fill-on-primary">
                                    {i + 1}
                                </text>
                                {tag && (
                                    <text x={p.x} y={p.y - MARKER_R - 6} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-ink">
                                        {tag}
                                    </text>
                                )}
                            </g>
                        )
                    })}
                </svg>
                <Compass aria-hidden="true" className="absolute left-3 top-3 size-6 text-ink-muted" />
                <div className="absolute right-3 top-3 flex flex-col gap-2">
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
