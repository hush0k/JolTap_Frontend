import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

// Content Security Policy: браузер выполняет скрипты только с нашего домена
// и отправляет запросы только на него. Даже если чужой код попадёт на страницу (XSS),
// он не сможет загрузить внешний скрипт или отправить токен на чужой сервер.
// Только для сборки: dev-сервер Vite использует инлайн-скрипты для горячей перезагрузки.
const csp = [
  "default-src 'self'",
  // blob: — Safari checks the MapLibre blob worker against script-src, not worker-src
  "script-src 'self' blob: https://accounts.google.com/gsi/client",
  "style-src 'self' https://fonts.googleapis.com https://accounts.google.com/gsi/",
  // The Google button is drawn in the page and sets inline style attributes; without this it shows unstyled
  "style-src-attr 'unsafe-inline'",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://pub-befb9964252548fbb86a27b3e5aa15a6.r2.dev https://accounts.google.com/gsi/",
  // Карта и поиск мест: MapTiler (стиль, тайлы, шрифты, геокодер); воркер MapLibre — blob
  // accounts.google.com/gsi: the Google sign-in button (script, frame and its requests)
  "connect-src 'self' https://api.maptiler.com https://accounts.google.com/gsi/",
  "frame-src https://accounts.google.com/gsi/",
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
      { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' },
    ],
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), contentSecurityPolicy()],
  // Воркер maplibre-gl подключён через new URL(..., import.meta.url): предсборка Vite его ломает
  optimizeDeps: {
    exclude: ['maplibre-gl'],
  },
  server: {
      port: 7777,
      strictPort: true,
      // Запросы к API идут через dev-сервер: для браузера это тот же домен,
      // поэтому не нужен CORS и не нужно открывать бэкенд для чужих сайтов
      proxy: {
        '/api': {
          target: 'http://localhost:8084',
          changeOrigin: true,
        },
      },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 40 },
            { name: 'router', test: /node_modules[\\/]react-router[\\/]/, priority: 30 },
            { name: 'i18n', test: /node_modules[\\/](i18next|react-i18next|i18next-browser-languagedetector)[\\/]/, priority: 20 },
            { name: 'query', test: /node_modules[\\/]@tanstack[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/shared/lib/testing/setup.ts'],
    css: false,
    testTimeout: 15000,
    hookTimeout: 15000,
    maxWorkers: 4,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
