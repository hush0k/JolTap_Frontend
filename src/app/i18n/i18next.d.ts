import 'i18next'
import type { Resources } from './resources.ts'

// Типизация: useTranslation('login') + t('welcomeBack') проверяются TypeScript'ом.
// Неймспейсы берутся из resources.ts — новый неймспейс добавляй туда.
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: Resources
  }
}
