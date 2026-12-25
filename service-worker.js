/* global self, caches */
// Template of /sw.js: vite.config.ts fills in the built files.
// The API is never cached: offline data is what the app itself saved.
const FILES = __FILES__
const APP = `jt-app-${FILES.join().split('').reduce((hash, c) => (hash * 31 + c.charCodeAt(0)) | 0, 0)}`
// Also deleted by the app when the session ends
const MEDIA = 'jt-media'
const MEDIA_LIMIT = 100
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']
const PHOTO_HOST = 'pub-befb9964252548fbb86a27b3e5aa15a6.r2.dev'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(APP).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('jt-app-') && k !== APP).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function cacheFirst(request, name) {
  const cache = await caches.open(name)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  // Cross-origin images come back opaque, with status 0
  if (response.ok || response.type === 'opaque') {
    await cache.put(request, response.clone())
    if (name === MEDIA) {
      const keys = await cache.keys()
      await Promise.all(keys.slice(0, -MEDIA_LIMIT).map((k) => cache.delete(k)))
    }
  }
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (request.mode === 'navigate') {
    if (url.pathname.startsWith('/api')) return
    event.respondWith(fetch(request).catch(() => caches.match('/', { cacheName: APP })))
  } else if (url.hostname === PHOTO_HOST) {
    event.respondWith(cacheFirst(request, MEDIA))
  } else if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirst(request, APP))
  } else if (url.origin === self.location.origin && request.destination && !url.pathname.startsWith('/api')) {
    // Scripts, styles and images of the app itself; XHR has no destination
    event.respondWith(cacheFirst(request, APP))
  }
})
