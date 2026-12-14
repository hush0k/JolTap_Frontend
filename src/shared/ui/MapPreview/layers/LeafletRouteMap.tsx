import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MapPoint, MapSegment } from "../MapPreview";

type Props = {
    points: MapPoint[]
    segments: MapSegment[]
    // Index of the zoom level: 0 shows the whole route, each next one is one map zoom closer
    levelIndex: number
    startLabel: string
    finishLabel: string
    ariaLabel: string
    // Called when tiles cannot be loaded, so the parent can show the schematic map
    onFail: () => void
}

const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
const FIT_PADDING: L.PointExpression = [44, 44]

function el(className: string, text?: string) {
    const node = document.createElement("div")
    node.className = className
    if (text) node.textContent = text
    return node
}

function markerIcon(n: number, tag: string | null) {
    const root = el("relative flex size-[26px] items-center justify-center rounded-pill border-2 border-card bg-primary text-[12px] font-semibold text-on-primary", String(n))
    if (tag) {
        const tagEl = el("absolute bottom-full mb-1 whitespace-nowrap text-[11px] font-semibold text-ink", tag)
        tagEl.classList.add("rounded-pill", "bg-card", "px-1.5")
        root.append(tagEl)
    }
    return L.divIcon({ html: root, className: "", iconSize: [26, 26], iconAnchor: [13, 13] })
}

function labelIcon(text: string) {
    const root = el("-translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-hairline bg-card px-1.5 font-mono text-[11px] text-ink", text)
    return L.divIcon({ html: root, className: "", iconSize: [0, 0] })
}

export function LeafletRouteMap({ points, segments, levelIndex, startLabel, finishLabel, ariaLabel, onFail }: Props) {
    const host = useRef<HTMLDivElement>(null)
    const mapRef = useRef<L.Map | null>(null)
    const baseZoom = useRef(0)
    const failRef = useRef(onFail)
    useEffect(() => {
        failRef.current = onFail
    })
    // Serialized, so the map is rebuilt only when the data really changes, not on every new array
    const pointsKey = JSON.stringify(points)
    const segmentsKey = JSON.stringify(segments)
    const levelRef = useRef(levelIndex)
    useEffect(() => {
        levelRef.current = levelIndex
    })

    useEffect(() => {
        if (!host.current) return
        const stablePoints: MapPoint[] = JSON.parse(pointsKey)
        const stableSegments: MapSegment[] = JSON.parse(segmentsKey)
        const map = L.map(host.current, { zoomControl: false, scrollWheelZoom: false, dragging: true })
        mapRef.current = map
        let failed = false
        const tiles = L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION })
        tiles.on("tileerror", () => {
            if (failed) return
            failed = true
            failRef.current()
        })
        tiles.addTo(map)

        const byId = new Map(stablePoints.map((p) => [p.id, p]))
        const latLngs = stablePoints.map((p): L.LatLngTuple => [p.lat, p.lng])
        if (latLngs.length > 1) L.polyline(latLngs, { className: "stroke-primary", weight: 4, opacity: 0.9, lineCap: "round", dashArray: "8 8" }).addTo(map)
        for (const s of stableSegments) {
            const a = byId.get(s.fromId)
            const b = byId.get(s.toId)
            if (a && b) L.marker([(a.lat + b.lat) / 2, (a.lng + b.lng) / 2], { icon: labelIcon(s.distanceLabel), interactive: false, keyboard: false }).addTo(map)
        }
        stablePoints.forEach((p, i) => {
            const tag = i === 0 ? startLabel : i === stablePoints.length - 1 ? finishLabel : null
            L.marker([p.lat, p.lng], { icon: markerIcon(i + 1, tag), title: p.label, keyboard: false }).addTo(map)
        })

        if (latLngs.length > 1) map.fitBounds(L.latLngBounds(latLngs), { padding: FIT_PADDING, maxZoom: 14, animate: false })
        else if (latLngs.length === 1) map.setView(latLngs[0], 11, { animate: false })
        else map.setView([48, 68], 4, { animate: false })
        baseZoom.current = map.getZoom()
        map.setZoom(baseZoom.current + levelRef.current, { animate: false })

        return () => {
            map.remove()
            mapRef.current = null
        }
    }, [pointsKey, segmentsKey, startLabel, finishLabel])

    useEffect(() => {
        mapRef.current?.setZoom(baseZoom.current + levelIndex)
    }, [levelIndex])

    return <div ref={host} role="img" aria-label={ariaLabel} className="size-full" />
}
