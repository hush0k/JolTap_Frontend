import { Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '@/shared/lib'
import { IconButton } from '@/shared/ui/IconButton'

export function ThemeToggle() {
  const { t } = useTranslation('header')
  const [theme, setTheme] = useTheme()
  const isDark = theme === 'dark'

  return (
    <IconButton
      icon={isDark ? Sun : Moon}
      variant="bordered"
      shape="round"
      size="lg"
      aria-label={isDark ? t('header.themeToLight') : t('header.themeToDark')}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    />
  )
}
