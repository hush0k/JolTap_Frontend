import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

export const companionTripLocales = { ru, kk, en } satisfies Locales<{ companionTrip: Record<string, string | Record<string, string>> }>
