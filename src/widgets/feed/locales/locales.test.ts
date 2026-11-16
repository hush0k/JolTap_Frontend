import { FEED_CATEGORIES } from '@/entities/post'
import { describe, expect, it } from 'vitest'
import en from './en.json'
import kk from './kk.json'
import ru from './ru.json'

type Locale = { feed: Record<string, unknown> }

// Flat dotted paths of every leaf string, e.g. "category.mountains"
const leafKeys = (node: unknown, prefix = ''): string[] => {
  if (typeof node !== 'object' || node === null) return [prefix]
  return Object.entries(node).flatMap(([key, value]) => leafKeys(value, prefix ? `${prefix}.${key}` : key))
}
const keysOf = (locale: Locale) => leafKeys(locale.feed).sort()

const valueAt = (locale: Locale, path: string) =>
  path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], locale.feed)

// Every "feed.xxx" literal used by non-test source files of this slice (raw text via Vite)
const sources = import.meta.glob(['../**/*.{ts,tsx}', '!../**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
const usedKeys = new Set<string>()
for (const source of Object.values(sources)) {
  for (const match of source.matchAll(/['"`]feed\.([A-Za-z.]+)['"`]/g)) usedKeys.add(match[1])
}

const locales = [
  ['ru', ru],
  ['kk', kk],
  ['en', en],
] as const

describe('feed locales', () => {
  it('have the same keys in ru, kk and en', () => {
    expect(keysOf(kk)).toEqual(keysOf(ru))
    expect(keysOf(en)).toEqual(keysOf(ru))
  })

  it.each(locales)('%s has no empty translations', (_name, locale) => {
    const empty = keysOf(locale).filter((path) => String(valueAt(locale, path)).trim() === '')
    expect(empty).toEqual([])
  })

  it('finds the keys used by the slice source (sanity check for the scan)', () => {
    expect(usedKeys.has('tabForYou')).toBe(true)
    expect(usedKeys.size).toBeGreaterThan(8)
  })

  it.each(locales)('%s defines every key the slice source uses', (_name, locale) => {
    const defined = new Set(keysOf(locale))
    expect([...usedKeys].filter((key) => !defined.has(key))).toEqual([])
  })

  it.each(locales)('%s has a label for every category', (_name, locale) => {
    const defined = new Set(keysOf(locale))
    expect(FEED_CATEGORIES.filter((c) => !defined.has(`category.${c}`))).toEqual([])
  })
})
