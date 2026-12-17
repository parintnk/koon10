import { test, expect } from '@playwright/test'
import th from '../../src/i18n/th.json' with { type: 'json' }
import en from '../../src/i18n/en.json' with { type: 'json' }

const SERVICES = ['web-design', 'seo', 'aeo'] as const

for (const [locale, dict, prefix] of [['th', th, ''], ['en', en, '/en']] as const) {
  for (const s of SERVICES) {
    const url = `${prefix}/services/${s}`
    test(`${url}: answer first, Service + FAQ + breadcrumb JSON-LD, full lead form`, async ({ page }) => {
      expect((await page.goto(url))?.status()).toBe(200)
      const p = dict.servicePages[s]
      await expect(page.locator('h1')).toHaveText(p.h1)
      await expect(page.locator('h1 + p')).toHaveText(p.answer)
      const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t))
      const types = ld.map((j) => j['@type']).flat()
      expect(types).toEqual(expect.arrayContaining(['Service', 'FAQPage', 'BreadcrumbList']))
      const faq = ld.find((j) => j['@type'] === 'FAQPage')
      await expect(page.locator('#faq details')).toHaveCount(faq.mainEntity.length)
      const form = page.locator('main form.lead-form')
      for (const f of ['name', 'email', 'phone', 'company', 'service', 'consent']) await expect(form.locator(`[name="${f}"]`)).toHaveCount(1)
      await expect(form.locator('select[name="service"]')).toHaveValue(s)
    })
  }
}

test('unknown services 404 and /th is redirected', async ({ request }) => {
  expect((await request.get('/services/ppc')).status()).toBe(404)
  expect((await request.get('/en/services/xyz')).status()).toBe(404)
  const r = await request.get('/th/services/seo', { maxRedirects: 0 })
  expect(r.status()).toBe(301)
  expect(r.headers().location).toMatch(/\/services\/seo$/)
})
