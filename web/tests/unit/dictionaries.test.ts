import { describe, expect, it } from 'vitest'
import th from '@/i18n/th.json'
import en from '@/i18n/en.json'

const shape = (v: unknown, p = ''): string[] =>
  Array.isArray(v) ? v.flatMap((x, i) => shape(x, `${p}[${i}]`))
  : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => shape(x, p ? `${p}.${k}` : k))
  : [`${p}:${typeof v}`]
const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []

describe('dictionaries', () => {
  it('en has exactly the same keys as th', () => {
    expect(shape(en).sort()).toEqual(shape(th).sort())
  })
  it('en contains no Thai characters', () => {
    expect(strings(en).filter((s) => /[\u0E01-\u0E3A\u0E40-\u0E5B]/ /* Thai script, excluding the ฿ currency sign */.test(s))).toEqual([])
  })
})
