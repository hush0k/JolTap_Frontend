import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { MAP_STYLE_URL, MAP_WORKER_URL } from "@/shared/config";

export type MapPickerPoint = {
    id: string
    // Already translated, shown as the marker tooltip
    label: string
    lat: number
    lng: number
}

export type MapPickerProps = {
    points: MapPickerPoint[]
    // A click on an empty place of the map
    onPick: (lat: number, lng: number) => void
    // A marker was dragged to a new place
    onMove: (id: string, lat: number, lng: number) => void
    // Already translated description of the map
    ariaLabel: string
    className?: string
}

maplibregl.setWorkerUrl(MAP_WORKER_URL)

const SOURCE = "picked-path"
const FIT_PADDING = 56
const MARKER_CLASS =
    "flex size-[26px] cursor-grab items-center justify-center rounded-pill border-2 border-card bg-primary text-[12px] font-semibold text-on-primary"

// The line color comes from the design token, so it follows the theme
const primaryColor = () => getComputedStyle(document.documentElement).getPropertyValue("--color-primary").trim()

const toCoords = (points: MapPickerPoint[]): [number, number][] => points.map((p) => [p.lng, p.lat])

// Map where points are added with a click and moved by dragging their markers
export function MapPicker({ points, onPick, onMove, ariaLabel, className = "" }: MapPickerProps) {
    const host = useRef<HTMLDivElement>(null)
    const mapRef = useRef<maplibregl.Map | null>(null)
    const markers = useRef<maplibregl.Marker[]>([])
    const fittedCount = useRef(-1)
    const [ready, setReady] = useState(false)
    const handlers = useRef({ onPick, onMove })
    useEffect(() => {
        handlers.current = { onPick, onMove }
    })

    useEffect(() => {
        if (!host.current) return
        const map = new maplibregl.Map({ container: host.current, style: MAP_STYLE_URL, center: [68, 48], zoom: 3, attributionControl: { compact: true } })
        mapRef.current = map
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right")
        map.on("error", (e) => console.error("[MapPicker]", e.error))
        map.on("click", (e) => handlers.current.onPick(e.lngLat.lat, e.lngLat.lng))
        map.on("load", () => {
            map.addSource(SOURCE, { type: "geojson", data: { type: "FeatureCollection", features: [] } })
            map.addLayer({
                id: SOURCE,
                type: "line",
                source: SOURCE,
                layout: { "line-cap": "round", "line-join": "round" },
                paint: { "line-color": primaryColor(), "line-width": 4, "line-dasharray": [2, 2] },
            })
            setReady(true)
        })
        return () => {
            map.remove()
            mapRef.current = null
            markers.current = []
            fittedCount.current = -1
            setReady(false)
        }
    }, [])

    useEffect(() => {
        const map = mapRef.current
        if (!map || !ready) return
        // A line needs two points; with fewer the source stays empty
        ;(map.getSource(SOURCE) as maplibregl.GeoJSONSource).setData(
            points.length > 1
                ? { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: toCoords(points) } }
                : { type: "FeatureCollection", features: [] },
        )
        for (const marker of markers.current) marker.remove()
        markers.current = points.map((p, i) => {
            const element = document.createElement("div")
            element.className = MARKER_CLASS
            element.textContent = String(i + 1)
            element.title = p.label
            // A click on a marker must not add a new point underneath it
            element.addEventListener("click", (e) => e.stopPropagation())
            const marker = new maplibregl.Marker({ element, draggable: true }).setLngLat([p.lng, p.lat]).addTo(map)
            marker.on("dragend", () => {
                const { lat, lng } = marker.getLngLat()
                handlers.current.onMove(p.id, lat, lng)
            })
            return marker
        })
        // Fit the view only when points are added or removed, not while a marker is dragged
        if (fittedCount.current !== points.length && points.length > 0) {
            const coords = toCoords(points)
            if (coords.length === 1) map.easeTo({ center: coords[0], zoom: Math.max(map.getZoom(), 10) })
            else map.fitBounds(coords.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0])), { padding: FIT_PADDING, maxZoom: 14 })
        }
        fittedCount.current = points.length
    }, [points, ready])

    return <div ref={host} role="application" aria-label={ariaLabel} className={`h-[280px] w-full overflow-hidden rounded-md bg-surface-soft ${className}`} />
}
