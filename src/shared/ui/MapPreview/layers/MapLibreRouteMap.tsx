import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import { MAP_WORKER_URL } from "@/shared/config";
import { MAP_STYLE_URL } from "../helpers/mapKey";
import "maplibre-gl/dist/maplibre-gl.css";
import type { MapPoint, MapSegment } from "../MapPreview";

maplibregl.setWorkerUrl(MAP_WORKER_URL)

type Props = {
    points: MapPoint[]
    segments: MapSegment[]
    // Index of the zoom level: 0 shows the whole route, each next one is one map zoom closer
    levelIndex: number
    startLabel: string
    finishLabel: string
    ariaLabel: string
    // Called when the map style cannot be loaded, so the parent can show the schematic map
    onFail: () => void
}

const FIT_PADDING = 48
const SOURCE = "route-path"

// The line color comes from the design token, so it follows the theme
const primaryColor = () => getComputedStyle(document.documentElement).getPropertyValue("--color-primary").trim()

function el(className: string, text?: string) {
    const node = document.createElement("div")
    node.className = className
    if (text) node.textContent = text
    return node
}

function markerElement(n: number, tag: string | null) {
    const root = el("relative flex size-[26px] items-center justify-center rounded-pill border-2 border-card bg-primary text-[12px] font-semibold text-on-primary", String(n))
    if (tag) {
        const tagEl = el("absolute bottom-full mb-1 whitespace-nowrap text-[11px] font-semibold text-ink", tag)
        tagEl.classList.add("rounded-pill", "bg-card", "px-1.5")
        root.append(tagEl)
    }
    return root
}

function labelElement(text: string) {
    const root = el("-translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-hairline bg-card px-1.5 font-mono text-[11px] text-ink", text)
    return root
}

export function MapLibreRouteMap({ points, segments, levelIndex, startLabel, finishLabel, ariaLabel, onFail }: Props) {
    const host = useRef<HTMLDivElement>(null)
    const mapRef = useRef<maplibregl.Map | null>(null)
    const baseZoom = useRef(0)
    const failRef = useRef(onFail)
    const levelRef = useRef(levelIndex)
    useEffect(() => {
        failRef.current = onFail
        levelRef.current = levelIndex
    })
    // Serialized, so the map is rebuilt only when the data really changes, not on every new array
    const pointsKey = JSON.stringify(points)
    const segmentsKey = JSON.stringify(segments)

    useEffect(() => {
        if (!host.current) return
        const pts: MapPoint[] = JSON.parse(pointsKey)
        const segs: MapSegment[] = JSON.parse(segmentsKey)
        let map: maplibregl.Map
        try {
            map = new maplibregl.Map({ container: host.current, style: MAP_STYLE_URL, center: [68, 48], zoom: 3, scrollZoom: false, attributionControl: { compact: true } })
        } catch {
            failRef.current()
            return
        }
        mapRef.current = map
        map.on("error", (e: { error: unknown }) => {
            // A broken style (bad key, no network) leaves the map empty: switch to the schematic one
            if (!map.isStyleLoaded()) failRef.current()
            else console.warn(e.error)
        })

        const coords = pts.map((p): [number, number] => [p.lng, p.lat])
        const byId = new Map(pts.map((p) => [p.id, p]))
        map.on("load", () => {
            if (coords.length > 1) {
                map.addSource(SOURCE, { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } } })
                map.addLayer({
                    id: SOURCE,
                    type: "line",
                    source: SOURCE,
                    layout: { "line-cap": "round", "line-join": "round" },
                    paint: { "line-color": primaryColor(), "line-width": 4, "line-dasharray": [2, 2] },
                })
            }
        })
        for (const s of segs) {
            const a = byId.get(s.fromId)
            const b = byId.get(s.toId)
            if (a && b) new maplibregl.Marker({ element: labelElement(s.distanceLabel) }).setLngLat([(a.lng + b.lng) / 2, (a.lat + b.lat) / 2]).addTo(map)
        }
        pts.forEach((p, i) => {
            const tag = i === 0 ? startLabel : i === pts.length - 1 ? finishLabel : null
            const element = markerElement(i + 1, tag)
            element.title = p.label
            new maplibregl.Marker({ element }).setLngLat([p.lng, p.lat]).addTo(map)
        })

        if (coords.length > 1) {
            const bounds = coords.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0]))
            map.fitBounds(bounds, { padding: FIT_PADDING, maxZoom: 14, animate: false })
        } else if (coords.length === 1) map.jumpTo({ center: coords[0], zoom: 11 })
        baseZoom.current = map.getZoom()
        map.jumpTo({ zoom: baseZoom.current + levelRef.current })

        return () => {
            map.remove()
            mapRef.current = null
        }
    }, [pointsKey, segmentsKey, startLabel, finishLabel])

    useEffect(() => {
        mapRef.current?.easeTo({ zoom: baseZoom.current + levelIndex, duration: 200 })
    }, [levelIndex])

    return <div ref={host} role="img" aria-label={ariaLabel} className="size-full" />
}
