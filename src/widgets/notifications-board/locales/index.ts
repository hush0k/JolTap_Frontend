import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

export const notificationsBoardLocales = { ru, kk, en } satisfies Locales<{ notificationsBoard: Record<string, string | Record<string, string>> }>
