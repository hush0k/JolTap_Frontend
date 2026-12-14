import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { describe, expect, it, vi } from 'vitest'
import { commonLocales } from '@/shared/config'
import { MapPreview } from './MapPreview'
import { COMPASS_RIGHT, MAP_HEIGHT, MAP_WIDTH, MARKER_R, ZOOM_BUTTONS_LEFT } from './helpers/mapLayout'
import { MAP_ZOOM_LEVELS } from './helpers/zoomLevels'
import type { MapPreviewProps } from './MapPreview'

// MapLibre cannot load tiles in jsdom: the mock fails at once, so the schematic SVG map is shown
vi.mock('./helpers/mapKey', () => ({ hasMapKey: true, MAP_STYLE_URL: '' }))
vi.mock('./layers/MapLibreRouteMap', () => ({
  MapLibreRouteMap: ({ onFail, ariaLabel }: { onFail: () => void; ariaLabel: string }) => {
    useEffect(() => {
      if (failTiles) onFail()
    }, [onFail])
    return <div role="img" aria-label={ariaLabel} data-testid="real-map" />
  },
}))
let failTiles = true

const i18n = createInstance()
void i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { common: commonLocales.en } },
  interpolation: { escapeValue: false },
})

const points = [
  { id: 'a', label: 'Almaty', lat: 43.25, lng: 76.9 },
  { id: 'b', label: 'Charyn', lat: 43.35, lng: 79.1 },
  { id: 'c', label: 'Kolsai', lat: 42.99, lng: 78.33 },
]
const segments = [
  { fromId: 'a', toId: 'b', distanceLabel: '190 km' },
  { fromId: 'b', toId: 'c', distanceLabel: '90 km' },
]

const renderMap = (props: Partial<MapPreviewProps> = {}) =>
  render(
    <I18nextProvider i18n={i18n}>
      <MapPreview points={points} segments={segments} ariaLabel="Route map" {...props} />
    </I18nextProvider>,
  )

describe('MapPreview', () => {
  it('shows the real map until tiles fail to load', async () => {
    failTiles = false
    renderMap()
    expect(screen.getByTestId('real-map')).toBeInTheDocument()
    failTiles = true
  })


  it('exposes the map as an image with the given label', () => {
    renderMap()
    expect(screen.getByRole('img', { name: 'Route map' })).toBeInTheDocument()
  })

  it('draws numbered markers and segment distances', () => {
    renderMap()
    for (const n of ['1', '2', '3']) expect(screen.getByText(n)).toBeInTheDocument()
    expect(screen.getByText('190 km')).toBeInTheDocument()
    expect(screen.getByText('90 km')).toBeInTheDocument()
    expect(screen.getAllByTestId('map-segment')).toHaveLength(2)
  })

  it('marks the first point as start and the last as finish', () => {
    renderMap()
    expect(screen.getByText('Start')).toBeInTheDocument()
    expect(screen.getByText('Finish')).toBeInTheDocument()
  })

  it('shows only the start for a single point and draws no lines', () => {
    renderMap({ points: [points[0]], segments: [] })
    expect(screen.getByText('Start')).toBeInTheDocument()
    expect(screen.queryByText('Finish')).not.toBeInTheDocument()
    expect(screen.queryAllByTestId('map-segment')).toHaveLength(0)
  })

  it('skips segments that reference unknown points', () => {
    renderMap({ segments: [{ fromId: 'a', toId: 'zzz', distanceLabel: '1 km' }] })
    expect(screen.queryByText('1 km')).not.toBeInTheDocument()
  })

  it('hides the compass from assistive tech', () => {
    const { container } = renderMap()
    expect(container.querySelector('svg.lucide-compass')).toHaveAttribute('aria-hidden', 'true')
  })

  it('zooms in and out through the callback', async () => {
    const onZoomChange = vi.fn()
    renderMap({ zoom: 1.35, onZoomChange })
    await userEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(onZoomChange).toHaveBeenLastCalledWith(1.7)
    await userEvent.click(screen.getByRole('button', { name: 'Zoom out' }))
    expect(onZoomChange).toHaveBeenLastCalledWith(1)
  })

  it('disables zoom out at the minimum and zoom in at the maximum', () => {
    const { unmount } = renderMap({ zoom: 1, onZoomChange: vi.fn() })
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeEnabled()
    unmount()
    renderMap({ zoom: 1.7, onZoomChange: vi.fn() })
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeEnabled()
  })

  it('does not call onZoomChange when the button is blocked', async () => {
    const onZoomChange = vi.fn()
    renderMap({ zoom: 1.7, onZoomChange })
    await userEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(onZoomChange).not.toHaveBeenCalled()
  })

  it('shows the open button only with onOpen and calls it', async () => {
    const onOpen = vi.fn()
    const { unmount } = renderMap()
    expect(screen.queryByRole('button', { name: 'Open route on the big map' })).not.toBeInTheDocument()
    unmount()
    renderMap({ onOpen })
    await userEvent.click(screen.getByRole('button', { name: 'Open route on the big map' }))
    expect(onOpen).toHaveBeenCalledTimes(1)
  })
})

const markerCenters = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('circle.fill-primary')).map((c) => ({
    cx: Number(c.getAttribute('cx')),
    cy: Number(c.getAttribute('cy')),
  }))

describe('MapPreview zoom and projection', () => {
  it('snaps an in-between zoom value to the nearest level before stepping', async () => {
    const onZoomChange = vi.fn()
    const { unmount } = renderMap({ zoom: 1.5, onZoomChange })
    await userEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(onZoomChange).toHaveBeenLastCalledWith(1.7)
    unmount()
    renderMap({ zoom: 1.5, onZoomChange })
    await userEvent.click(screen.getByRole('button', { name: 'Zoom out' }))
    expect(onZoomChange).toHaveBeenLastCalledWith(1)
  })

  it('disables both zoom buttons without onZoomChange', async () => {
    renderMap({ zoom: 1.35 })
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled()
    expect(screen.getByRole('img', { name: 'Route map' })).toBeInTheDocument()
  })

  it('spreads markers apart when zoomed in', () => {
    const compact = [
      { id: 'a', label: 'A', lat: 43.2, lng: 76.9 },
      { id: 'b', label: 'B', lat: 43.25, lng: 77.0 },
      { id: 'c', label: 'C', lat: 43.3, lng: 77.1 },
    ]
    const { container, unmount } = renderMap({ points: compact, zoom: 1 })
    const near = markerCenters(container)
    unmount()
    const { container: zoomed } = renderMap({ points: compact, zoom: 1.35 })
    const far = markerCenters(zoomed)
    const spread = (m: { cx: number; cy: number }[]) => Math.max(...m.map((p) => p.cx)) - Math.min(...m.map((p) => p.cx)) + Math.max(...m.map((p) => p.cy)) - Math.min(...m.map((p) => p.cy))
    expect(spread(far)).toBeGreaterThan(spread(near))
  })

  it('keeps every marker inside the map box on every zoom level with a spread-out route', () => {
    const wide = [
      { id: 'a', label: 'West', lat: 43.0, lng: 76.0 },
      { id: 'b', label: 'Mid', lat: 43.5, lng: 77.5 },
      { id: 'c', label: 'East', lat: 44.0, lng: 79.0 },
    ]
    for (const zoom of MAP_ZOOM_LEVELS) {
      const { container, unmount } = renderMap({ points: wide, segments: [], zoom })
      const centers = markerCenters(container)
      expect(centers).toHaveLength(3)
      for (const { cx, cy } of centers) {
        expect(cx).toBeGreaterThanOrEqual(13)
        expect(cx).toBeLessThanOrEqual(360 - 13)
        expect(cy).toBeGreaterThanOrEqual(13)
        expect(cy).toBeLessThanOrEqual(250 - 13)
      }
      unmount()
    }
  })

  it('keeps markers away from the compass and zoom buttons with a north-east extreme point', () => {
    const extreme = [
      { id: 'a', label: 'SW', lat: 43.0, lng: 76.0 },
      { id: 'b', label: 'Mid', lat: 43.2, lng: 77.0 },
      { id: 'c', label: 'NE', lat: 44.5, lng: 80.0 },
    ]
    for (const zoom of MAP_ZOOM_LEVELS) {
      const { container, unmount } = renderMap({ points: extreme, segments: [], zoom })
      for (const { cx, cy } of markerCenters(container)) {
        expect(cx - MARKER_R).toBeGreaterThanOrEqual(COMPASS_RIGHT)
        expect(cx + MARKER_R).toBeLessThanOrEqual(ZOOM_BUTTONS_LEFT)
        expect(cx - MARKER_R).toBeGreaterThanOrEqual(0)
        expect(cx + MARKER_R).toBeLessThanOrEqual(MAP_WIDTH)
        expect(cy - MARKER_R).toBeGreaterThanOrEqual(0)
        expect(cy + MARKER_R).toBeLessThanOrEqual(MAP_HEIGHT)
      }
      unmount()
    }
  })
})
