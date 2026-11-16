import { describe, expect, it } from 'vitest'
import en from './en.json'
import kk from './kk.json'
import ru from './ru.json'

// Plural forms differ per language (kk has only one/other), so compare base keys
const baseKeys = (locale: { post: Record<string, string> }) =>
  [...new Set(Object.keys(locale.post).map((k) => k.replace(/_(zero|one|two|few|many|other)$/, '')))].sort()

const hasKey = (locale: { post: Record<string, string> }, base: string) =>
  base in locale.post || `${base}_one` in locale.post || `${base}_other` in locale.post

// Collect every "post.xxx" literal used by non-test source files of this slice (raw text via Vite)
const sources = import.meta.glob(['../**/*.{ts,tsx}', '!../**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
const usedKeys = new Set<string>()
for (const source of Object.values(sources)) {
  for (const match of source.matchAll(/['"`](post\.[A-Za-z]+)['"`]/g)) {
    usedKeys.add(match[1].slice('post.'.length))
  }
}

describe('post locales', () => {
  it('have the same keys in ru, kk and en', () => {
    expect(baseKeys(kk)).toEqual(baseKeys(ru))
    expect(baseKeys(en)).toEqual(baseKeys(ru))
  })

  it('kk has only the one and other plural forms', () => {
    const plural = Object.keys(kk.post).filter((k) => /_(zero|two|few|many)$/.test(k))
    expect(plural).toEqual([])
  })

  it.each([
    ['ru', ru],
    ['kk', kk],
    ['en', en],
  ])('%s has no unused close and location keys', (_name, locale) => {
    expect(locale.post).not.toHaveProperty('close')
    expect(locale.post).not.toHaveProperty('location')
  })

  it('finds the keys used by the slice source (sanity check for the scan)', () => {
    expect(usedKeys.has('commentsCount')).toBe(true)
    expect(usedKeys.has('lightboxLabel')).toBe(true)
    expect(usedKeys.size).toBeGreaterThan(15)
  })

  it.each([
    ['ru', ru],
    ['kk', kk],
    ['en', en],
  ])('%s defines every key the slice source uses', (_name, locale) => {
    const missing = [...usedKeys].filter((key) => !hasKey(locale, key))
    expect(missing).toEqual([])
  })

  it.each([
    ['ru', ru],
    ['kk', kk],
    ['en', en],
  ])('%s has no keys that the slice source does not use', (_name, locale) => {
    const unused = baseKeys(locale).filter((key) => !usedKeys.has(key))
    expect(unused).toEqual([])
  })
})
