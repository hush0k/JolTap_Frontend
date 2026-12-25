import { useSyncExternalStore } from 'react'

const RECHECK_MS = 5_000

// navigator.onLine can stay true without internet (Safari on Wi-Fi off), so failed requests are double-checked
let reachable = true
let checking = false
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

export const isOnline = () => navigator.onLine && reachable

function setReachable(value: boolean) {
  reachable = value
  listeners.forEach((notify) => notify())
}

// Asks our own origin, not the backend: a backend outage is not "offline".
// HEAD is never answered by the service worker, so it really goes to the network.
export async function reportNetworkFailure() {
  if (checking) return
  checking = true
  clearTimeout(timer)
  try {
    await fetch('/', { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(RECHECK_MS) })
    setReachable(true)
  } catch {
    setReachable(false)
    timer = setTimeout(reportNetworkFailure, RECHECK_MS)
  } finally {
    checking = false
  }
}

export function subscribeOnline(onChange: () => void) {
  // The browser noticed a reconnect: trust it until a request fails again
  const onReconnect = () => {
    reachable = true
    onChange()
  }
  listeners.add(onChange)
  window.addEventListener('online', onReconnect)
  window.addEventListener('offline', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('online', onReconnect)
    window.removeEventListener('offline', onChange)
  }
}

export const useOnline = () => useSyncExternalStore(subscribeOnline, isOnline)
