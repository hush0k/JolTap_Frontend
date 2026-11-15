import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

// satisfies: если в kk/en не хватает ключа из ru — ошибка TypeScript.
export const authLocales = { ru, kk, en } satisfies Locales<typeof ru>
