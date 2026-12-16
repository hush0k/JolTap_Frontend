import { useSyncExternalStore } from 'react'

// Avatar chosen at registration that could not be uploaded yet (no sign-in, or the upload failed).
// Kept in memory only, so it is lost on page reload.
let pending: File | null = null
const listeners = new Set<() => void>()

export const pendingAvatar = {
  get: () => pending,
  set(file: File | null) {
    pending = file
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export const usePendingAvatar = (): File | null => useSyncExternalStore(pendingAvatar.subscribe, pendingAvatar.get)
