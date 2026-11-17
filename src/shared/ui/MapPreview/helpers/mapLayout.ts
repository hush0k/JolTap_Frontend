export const MAP_WIDTH = 360
export const MAP_HEIGHT = 250
export const MARKER_R = 13
// Half width of the widest Start/Finish tag, plus a small gap
export const TAG_HALF_WIDTH = 22
export const OVERLAY_GAP = 4
// Overlay zones in viewBox units: compass (top left) and zoom buttons (right strip)
export const COMPASS_RIGHT = 36
export const ZOOM_BUTTONS_LEFT = 304
// Safe marker centre ranges after zoom
export const CLAMP_LEFT = COMPASS_RIGHT + OVERLAY_GAP + TAG_HALF_WIDTH
export const CLAMP_RIGHT = ZOOM_BUTTONS_LEFT - OVERLAY_GAP - TAG_HALF_WIDTH
// Room for the marker, the number and the Start/Finish tag above it
export const CLAMP_TOP = 38
export const CLAMP_BOTTOM = 18
