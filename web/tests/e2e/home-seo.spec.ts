import { test, expect } from '@playwright/test'

test('homepage SEO basics', async ({ page }) => {
  const imgTypes: string[] = []
  page.on('response', (r) => { if (r.request().resourceType() === 'image') imgTypes.push(r.headers()['content-type'] ?? '') })
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('img[fetchpriority=high]')).toHaveCount(1)
  await expect(page.locator('.hero .slide img[fetchpriority=high]')).toHaveCount(1)
  const missing = await page.locator('img').evaluateAll((imgs) => imgs.filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).length)
  expect(missing).toBe(0)
  expect(imgTypes.length).toBeGreaterThan(0)
  for (const t of imgTypes) expect(t).toBe('image/webp')
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((s) => JSON.parse(s))
  const faq = ld.find((x) => x['@type'] === 'FAQPage')
  expect(faq.mainEntity.length).toBe(await page.locator('#faq details').count())
})
