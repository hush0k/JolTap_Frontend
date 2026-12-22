import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import { supportedLanguages, type Language } from '@/shared/config'

// Each language is written in itself, so it stays readable whatever the current one is
const names: Record<Language, string> = { ru: 'Русский', kk: 'Қазақша', en: 'English' }

export function LanguagePicker() {
  const { t, i18n } = useTranslation('appearanceSettings')
  const current = (supportedLanguages.find((l) => i18n.language.startsWith(l)) ?? 'ru') as Language

  return (
    <div role="radiogroup" aria-label={t('appearanceSettings.language')} className="overflow-hidden rounded-md bg-card shadow-card">
      {supportedLanguages.map((lng) => (
        <button
          key={lng}
          type="button"
          role="radio"
          aria-checked={lng === current}
          onClick={() => void i18n.changeLanguage(lng)}
          className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 border-b border-hairline px-4 py-2 text-left last:border-b-0 hover:bg-surface-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring"
        >
          <span className="flex flex-col">
            <span className="text-body font-semibold text-ink">{names[lng]}</span>
            <span className="text-caption text-ink-muted">{lng.toUpperCase()}</span>
          </span>
          {lng === current && <Check aria-hidden size={20} className="text-primary" />}
        </button>
      ))}
    </div>
  )
}
