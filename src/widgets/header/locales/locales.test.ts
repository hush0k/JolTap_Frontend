import { describe, expect, it } from 'vitest'
import en from './en.json'
import kk from './kk.json'
import ru from './ru.json'

type Locale = { header: Record<string, unknown> }

// Flat dotted paths of every leaf string, e.g. "lang.ru"
const leafKeys = (node: unknown, prefix = ''): string[] => {
  if (typeof node !== 'object' || node === null) return [prefix]
  return Object.entries(node).flatMap(([key, value]) => leafKeys(value, prefix ? `${prefix}.${key}` : key))
}
const keysOf = (locale: Locale) => leafKeys(locale.header).sort()

const valueAt = (locale: Locale, path: string) =>
  path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], locale.header)

// Every "header.xxx" literal used by non-test source files of this slice (raw text via Vite)
const sources = import.meta.glob(['../**/*.{ts,tsx}', '!../**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
const usedKeys = new Set<string>()
for (const source of Object.values(sources)) {
  for (const match of source.matchAll(/['"`]header\.([A-Za-z.]+)['"`]/g)) usedKeys.add(match[1])
}

const locales = [
  ['ru', ru],
  ['kk', kk],
  ['en', en],
] as const

describe('header locales', () => {
  it('have the same keys in ru, kk and en', () => {
    expect(keysOf(kk)).toEqual(keysOf(ru))
    expect(keysOf(en)).toEqual(keysOf(ru))
  })

  it.each(locales)('%s has no empty translations', (_name, locale) => {
    const empty = keysOf(locale).filter((path) => String(valueAt(locale, path)).trim() === '')
    expect(empty).toEqual([])
  })

  it('finds the keys used by the slice source (sanity check for the scan)', () => {
    expect(usedKeys.has('nav')).toBe(true)
    expect(usedKeys.size).toBeGreaterThan(8)
  })

  it.each(locales)('%s defines every key the slice source uses', (_name, locale) => {
    const defined = new Set(keysOf(locale))
    expect([...usedKeys].filter((key) => !defined.has(key))).toEqual([])
  })
})
