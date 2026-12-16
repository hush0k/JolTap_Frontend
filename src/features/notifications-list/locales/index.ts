import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

export const notificationsListLocales = { ru, kk, en } satisfies Locales<{ notificationsList: Record<string, string | Record<string, string>> }>
