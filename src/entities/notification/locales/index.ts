import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

export const notificationLocales = { ru, kk, en } satisfies Locales<{ notification: Record<string, string | Record<string, string>> }>
