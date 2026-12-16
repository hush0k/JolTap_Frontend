import type { Locales } from '@/shared/config'
import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'

export const companionsBoardLocales = { ru, kk, en } satisfies Locales<{ companionsBoard: Record<string, string> }>
