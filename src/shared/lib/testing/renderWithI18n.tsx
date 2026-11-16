import { render } from '@testing-library/react'
import { createInstance } from 'i18next'
import type { ReactElement } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { commonLocales } from '@/shared/config'

type Namespaces = Record<string, object>

// Test helper: renders in English with the common namespace plus the given ones (e.g. a slice's own locales)
export function renderWithI18n(ui: ReactElement, namespaces: Namespaces = {}) {
  const i18n = createInstance()
  void i18n.use(initReactI18next).init({
    lng: 'en',
    defaultNS: 'common',
    resources: { en: { ...namespaces, common: commonLocales.en } },
    interpolation: { escapeValue: false },
  })
  return render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>)
}
