export const supportedLanguages = ['ru', 'kk', 'en'] as const
export type Language = (typeof supportedLanguages)[number]
export const defaultLanguage: Language = 'ru'

export type Locales<T> = Record<Language, T>
export { commonLocales } from './locales'
