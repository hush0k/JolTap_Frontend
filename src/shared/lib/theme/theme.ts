import { useSyncExternalStore } from "react"

export type Theme = "light" | "dark"

export const THEME_STORAGE_KEY = "theme"

const listeners = new Set<() => void>()

function isTheme(value: unknown): value is Theme {
    return value === "light" || value === "dark"
}

function readStored(): Theme | null {
    try {
        const value = localStorage.getItem(THEME_STORAGE_KEY)
        return isTheme(value) ? value : null
    } catch {
        return null
    }
}

// Saved choice wins; otherwise follow the system preference
export function getTheme(): Theme {
    const stored = readStored()
    if (stored) return stored
    const prefersDark = typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches
    return prefersDark ? "dark" : "light"
}

export function applyTheme(theme: Theme = getTheme()) {
    document.documentElement.dataset.theme = theme
}

export function setTheme(theme: Theme) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
        // Storage can be unavailable (private mode); the theme still applies for this session
    }
    applyTheme(theme)
    listeners.forEach((listener) => listener())
}

// Re-render on in-app changes, on other tabs (storage) and on system preference changes
function subscribe(listener: () => void) {
    listeners.add(listener)
    const media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null
    const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === THEME_STORAGE_KEY) listener()
    }
    media?.addEventListener?.("change", listener)
    window.addEventListener("storage", onStorage)
    return () => {
        listeners.delete(listener)
        media?.removeEventListener?.("change", listener)
        window.removeEventListener("storage", onStorage)
    }
}

export function useTheme(): [Theme, (theme: Theme) => void] {
    const theme = useSyncExternalStore(subscribe, getTheme, () => "light" as Theme)
    return [theme, setTheme]
}

export type ThemeChoice = Theme | "system"

// What the user picked; "system" means nothing is saved and the OS preference decides
export function getThemeChoice(): ThemeChoice {
    return readStored() ?? "system"
}

export function setThemeChoice(choice: ThemeChoice) {
    if (choice !== "system") return setTheme(choice)
    try {
        localStorage.removeItem(THEME_STORAGE_KEY)
    } catch {
        // Storage can be unavailable (private mode); the theme still applies for this session
    }
    applyTheme()
    listeners.forEach((listener) => listener())
}

export function useThemeChoice(): [ThemeChoice, (choice: ThemeChoice) => void] {
    const choice = useSyncExternalStore(subscribe, getThemeChoice, () => "system" as ThemeChoice)
    return [choice, setThemeChoice]
}
