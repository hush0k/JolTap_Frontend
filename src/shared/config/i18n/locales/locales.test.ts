import { describe, expect, it } from 'vitest'
import en from './en.json'
import kk from './kk.json'
import ru from './ru.json'

// Flat dotted paths of every leaf string, e.g. "ui.close"
const leafKeys = (node: unknown, prefix = ''): string[] => {
  if (typeof node !== 'object' || node === null) return [prefix]
  return Object.entries(node).flatMap(([key, value]) => leafKeys(value, prefix ? `${prefix}.${key}` : key))
}

const pluralSuffix = /_(zero|one|two|few|many|other)$/
const baseKeys = (node: unknown) => [...new Set(leafKeys(node).map((k) => k.replace(pluralSuffix, '')))].sort()

describe('common locales', () => {
  it('have the same keys in ru, kk and en', () => {
    expect(baseKeys(kk)).toEqual(baseKeys(ru))
    expect(baseKeys(en)).toEqual(baseKeys(ru))
  })

  it('have no empty translations', () => {
    for (const locale of [ru, kk, en]) {
      const empty = leafKeys(locale).filter((path) => {
        const value = path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], locale)
        return typeof value !== 'string' || value.trim() === ''
      })
      expect(empty).toEqual([])
    }
  })
})
