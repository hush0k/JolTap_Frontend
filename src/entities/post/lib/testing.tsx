import { render } from '@testing-library/react'
import { createInstance } from 'i18next'
import type { ReactElement } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { commonLocales } from '@/shared/config'
import { postLocales } from '../locales'

// Test helper: renders with the post and common namespaces in English
export function renderWithI18n(ui: ReactElement) {
  const i18n = createInstance()
  void i18n.use(initReactI18next).init({
    lng: 'en',
    defaultNS: 'common',
    resources: { en: { post: postLocales.en, common: commonLocales.en } },
    interpolation: { escapeValue: false },
  })
  return render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)
}
