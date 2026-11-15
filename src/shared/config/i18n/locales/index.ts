import ru from './ru.json'
import kk from './kk.json'
import en from './en.json'
import type { Locales } from '../index'

// Общие строки полей ввода. Неймспейс: common
export const commonLocales = { ru, kk, en } satisfies Locales<typeof ru>
