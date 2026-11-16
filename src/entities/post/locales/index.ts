import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

// satisfies: if kk/en miss a key from ru, TypeScript errors.
export const postLocales = { ru, kk, en } satisfies Locales<typeof ru>
