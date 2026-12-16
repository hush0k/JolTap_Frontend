import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

export const managePostLocales = { ru, kk, en } satisfies Locales<{ managePost: Record<string, string> }>
