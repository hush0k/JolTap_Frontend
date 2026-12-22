import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import { useThemeChoice, type ThemeChoice } from '@/shared/lib'

const choices = ['light', 'dark', 'system'] as const satisfies readonly ThemeChoice[]

// Tiny preview of each theme; the colours come from fixed token pairs so they do not follow the active theme
const previews: Record<ThemeChoice, string> = {
  light: 'bg-sand-100',
  dark: 'bg-scrim-strong',
  system: 'bg-sand-100',
}

export function ThemePicker() {
  const { t } = useTranslation('appearanceSettings')
  const [current, setChoice] = useThemeChoice()
  const labels = {
    light: t('appearanceSettings.light'),
    dark: t('appearanceSettings.dark'),
    system: t('appearanceSettings.system'),
  }

  return (
    <div role="radiogroup" aria-label={t('appearanceSettings.theme')} className="grid grid-cols-3 gap-2 rounded-md bg-card p-3 shadow-card md:gap-3 md:p-4">
      {choices.map((choice) => {
        const selected = current === choice
        return (
          <button
            key={choice}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setChoice(choice)}
            className={`relative flex cursor-pointer flex-col gap-2 rounded-md border-2 p-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${selected ? 'border-primary' : 'border-hairline'}`}
          >
            <span className={`relative flex h-14 flex-col justify-center gap-1 overflow-hidden rounded-field px-2 md:h-[72px] ${previews[choice]}`}>
              <span className={`h-1.5 w-3/4 rounded-pill ${choice === 'dark' ? 'bg-forest-300' : 'bg-forest-700'}`} />
              <span className={`h-1.5 w-1/2 rounded-pill ${choice === 'dark' ? 'bg-on-scrim/40' : 'bg-sand-300'}`} />
              {choice === 'system' && <span aria-hidden className="absolute inset-0 bg-scrim-strong [clip-path:polygon(100%_0,100%_100%,0_100%)]" />}
            </span>
            <span className="text-body-sm font-semibold text-ink">{labels[choice]}</span>
            {selected && (
              <span aria-hidden className="absolute right-1.5 top-1.5 inline-flex size-5 items-center justify-center rounded-full bg-primary text-on-primary">
                <Check size={12} strokeWidth={3} />
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
