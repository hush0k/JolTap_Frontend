import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

// Plural forms differ per language, so key parity is not enforced by the type
export const likePostLocales = { ru, kk, en } satisfies Locales<{ likePost: Record<string, string> }>
