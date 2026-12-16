import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

export const manageTripRequestsLocales = { ru, kk, en } satisfies Locales<{ manageTripRequests: Record<string, string> }>
