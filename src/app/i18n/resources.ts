import type { Language, Locales } from '@/shared/config'
import { supportedLanguages, commonLocales } from '@/shared/config'
import { loginLocales } from '@/pages/login'
import { authLocales } from '@/features/auth'
import { registerPageLocales } from '@/pages/register'
import { registerLocales } from '@/features/register'
import { rankLocales } from '@/entities/rank'
import { userLocales } from '@/entities/user'
import { postLocales } from '@/entities/post'
import { datePickerLocales } from '@/shared/ui/DatePicker'

// Реестр неймспейсов: каждый слайс держит переводы у себя в locales/,
// здесь их только подключаем. Ключ = имя неймспейса для useTranslation().
export const namespaces = {
  login: loginLocales,
  auth: authLocales,
  registerPage: registerPageLocales,
  register: registerLocales,
  rank: rankLocales,
  user: userLocales,
  post: postLocales,
  datePicker: datePickerLocales,
  common: commonLocales,
}

type Namespaces = typeof namespaces
type Resources = { [Ns in keyof Namespaces]: Namespaces[Ns][Language] }

function buildResources() {
  const entries = supportedLanguages.map((lng) => {
    const bundle = Object.fromEntries(
      Object.entries(namespaces).map(([ns, locales]) => [ns, (locales as Locales<unknown>)[lng]]),
    )
    return [lng, bundle]
  })
  return Object.fromEntries(entries) as Record<Language, Resources>
}

export const resources = buildResources()
export type { Resources }
