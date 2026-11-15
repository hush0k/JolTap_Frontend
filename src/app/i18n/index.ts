import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import { defaultLanguage, supportedLanguages } from '@/shared/config'
import { resources } from './resources.ts'

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: defaultLanguage,
    supportedLngs: supportedLanguages,
    nonExplicitSupportedLngs: true, // 'ru-RU' -> 'ru'
    interpolation: {
      escapeValue: false, // React сам экранирует
    },
    detection: {
      // Сначала выбор пользователя, потом язык браузера.
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'lang',
      caches: ['localStorage'],
    },
  })

// Держим <html lang> в актуальном состоянии.
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
})

export default i18n
