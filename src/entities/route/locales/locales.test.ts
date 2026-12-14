import { describe, expect, it } from 'vitest'
import en from './en.json'
import kk from './kk.json'
import ru from './ru.json'

type Locale = { route: Record<string, string> }

// Plural forms differ per language (kk has only one/other), so compare base keys
const baseKeys = (locale: Locale) =>
  [...new Set(Object.keys(locale.route).map((k) => k.replace(/_(zero|one|two|few|many|other)$/, '')))].sort()

const hasKey = (locale: Locale, base: string) =>
  base in locale.route || `${base}_one` in locale.route || `${base}_other` in locale.route

const sources = import.meta.glob(['../ui/*.{ts,tsx}', '../lib/*.{ts,tsx}', '../api/*.{ts,tsx}', '!../**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
const usedKeys = new Set<string>()
for (const source of Object.values(sources)) {
  for (const match of source.matchAll(/['"`](route\.[A-Za-z]+)['"`]/g)) {
    usedKeys.add(match[1].slice('route.'.length))
  }
}

describe('route locales', () => {
  it('have the same keys in ru, kk and en', () => {
    expect(baseKeys(kk)).toEqual(baseKeys(ru))
    expect(baseKeys(en)).toEqual(baseKeys(ru))
  })

  it('kk has only the one and other plural forms', () => {
    expect(Object.keys(kk.route).filter((k) => /_(zero|two|few|many)$/.test(k))).toEqual([])
  })

  it('scan finds the keys used by the slice source', () => {
    expect(usedKeys.size).toBeGreaterThan(20)
  })

  it.each([
    ['ru', ru],
    ['kk', kk],
    ['en', en],
  ])('%s defines every used key and has no unused ones', (_name, locale) => {
    expect([...usedKeys].filter((k) => !hasKey(locale, k))).toEqual([])
    expect(baseKeys(locale).filter((k) => !usedKeys.has(k))).toEqual([])
  })
})
