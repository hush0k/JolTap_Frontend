import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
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
  "script-src 'self' blob:",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://pub-befb9964252548fbb86a27b3e5aa15a6.r2.dev",
  // Карта и поиск мест: MapTiler (стиль, тайлы, шрифты, геокодер); воркер MapLibre — blob
  "connect-src 'self' https://api.maptiler.com",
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

// Emits sw.js with the list of built files, so the whole app is cached on install
// and a new build changes the worker (and drops the old cache)
function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = ['/', ...Object.keys(bundle).filter((file) => file.startsWith('assets/')).map((file) => `/${file}`)]
      const template = readFileSync(new URL('./service-worker.js', import.meta.url), 'utf8')
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: template.replace('__FILES__', JSON.stringify(files)) })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), contentSecurityPolicy(), serviceWorker()],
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
