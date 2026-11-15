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
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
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
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/shared/lib/testing/setup.ts'],
    css: false,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
