import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

// satisfies: a missing key in kk/en is a TypeScript error
export const savePostLocales = { ru, kk, en } satisfies Locales<typeof ru>
