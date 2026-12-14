import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { projectPoints } from "../helpers/projectPoints";
import { CLAMP_BOTTOM, CLAMP_LEFT, CLAMP_RIGHT, CLAMP_TOP, MAP_HEIGHT as HEIGHT, MAP_WIDTH as WIDTH, MARKER_R } from "../helpers/mapLayout"
import type { MapPoint, MapSegment } from "../MapPreview";

type Props = { points: MapPoint[]; segments: MapSegment[]; scale: number; ariaLabel: string }

// Fit the route at zoom 1 inside the safe clamp range, so zooming in has room to spread markers
const PADDING = (WIDTH - (CLAMP_RIGHT - CLAMP_LEFT)) / 2

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

// Schematic fallback used when the map tiles cannot be loaded
export function SvgRouteMap({ points, segments, scale, ariaLabel }: Props) {
    const { t } = useTranslation("common")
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
    return (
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
    )
}
