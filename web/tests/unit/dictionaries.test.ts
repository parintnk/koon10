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

const KEYWORDS: Record<'th' | 'en', Record<string, string[]>> = {
  th: { seo: ['รับทำ SEO'], aeo: ['AEO', 'AI SEO'], 'web-design': ['รับทำเว็บไซต์'] },
  en: { seo: ['SEO Agency in Bangkok'], aeo: ['AEO'], 'web-design': ['Website Design'] },
}

describe('service pages copy (spec §3, §10)', () => {
  for (const [locale, dict] of [['th', th], ['en', en]] as const) {
    for (const service of ['web-design', 'seo', 'aeo'] as const) {
      const p = dict.servicePages[service]
      it(`${locale}/${service}: direct answer length, FAQ 5–8, sections 3–5, keywords in title and h1`, () => {
        if (locale === 'en') {
          const words = p.answer.trim().split(/\s+/).length
          expect(words).toBeGreaterThanOrEqual(40)
          expect(words).toBeLessThanOrEqual(60)
        } else {
          expect(p.answer.length).toBeGreaterThanOrEqual(100)
          expect(p.answer.length).toBeLessThanOrEqual(300)
        }
        expect(p.faq.length).toBeGreaterThanOrEqual(5)
        expect(p.faq.length).toBeLessThanOrEqual(8)
        expect(p.sections.length).toBeGreaterThanOrEqual(3)
        expect(p.sections.length).toBeLessThanOrEqual(5)
        expect(p.steps).toHaveLength(4)
        for (const k of KEYWORDS[locale][service]) {
          expect(p.metaTitle).toContain(k)
          expect(p.h1).toContain(k)
        }
      })
    }
  }
})

describe('pricing page keywords (spec §3)', () => {
  it('Thai title and h1 contain "รับทำ SEO รายเดือน", English "SEO Pricing"', () => {
    for (const s of [th.pages.pricing.metaTitle, th.pages.pricing.h1]) expect(s).toContain('รับทำ SEO รายเดือน')
    for (const s of [en.pages.pricing.metaTitle, en.pages.pricing.h1]) expect(s).toContain('SEO Pricing')
  })
})
