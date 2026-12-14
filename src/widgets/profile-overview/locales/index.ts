import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

// Plural forms differ per language, so the key sets are not compared by type
export const profileOverviewLocales = { ru, kk, en } satisfies Locales<{ profileOverview: Record<string, string> }>
