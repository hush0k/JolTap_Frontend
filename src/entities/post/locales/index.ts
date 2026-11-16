import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

// Plural forms differ per language, so key parity is checked in locales.test.ts
export const postLocales = { ru, kk, en } satisfies Locales<{ post: Record<string, string> }>
