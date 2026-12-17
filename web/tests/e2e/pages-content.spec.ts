import { test, expect } from '@playwright/test'
import { siteConfig } from '../../src/site.config'
import { adminSession } from './helpers/admin'

test('/pricing shows the three homepage plans and no prices', async ({ page }) => {
  await page.goto('/pricing')
  await expect(page.locator('.plans .plan')).toHaveCount(3)
  const text = await page.locator('main').innerText()
  expect(text).not.toMatch(/฿|\d[\d,]*\s*บาท/)
})

test('/contact shows the contacts from site config and a full form', async ({ page }) => {
  await page.goto('/contact')
  const main = page.locator('main')
  await expect(main.getByText(siteConfig.contacts.email).first()).toBeVisible()
  await expect(main.getByText(siteConfig.contacts.lineId).first()).toBeVisible()
  await expect(main.locator(`a[href="tel:${siteConfig.contacts.phone}"]`)).toHaveCount(1)
  await expect(main.locator('form.lead-form [name="company"]')).toHaveCount(1)
})

test('/contact?website= prefills the website field', async ({ page }) => {
  await page.goto('/contact?website=example.com')
  await expect(page.locator('main form [name="website"]')).toHaveValue('example.com')
})

test('/contact?website= with hostile input stays plain text, cut to 300 characters', async ({ page }) => {
  const evil = '"><script>window.x=1</script>' + 'a'.repeat(5000)
  await page.goto('/contact?website=' + encodeURIComponent(evil))
  expect(await page.evaluate(() => (window as unknown as { x?: number }).x)).toBeUndefined()
  const v = await page.locator('main form [name="website"]').inputValue()
  expect(v.length).toBeLessThanOrEqual(300)
  expect(v.startsWith('"><script>')).toBe(true)
  expect(await page.locator('main script:not([type="application/ld+json"])').count()).toBe(0)
})

test('/work hides placeholder case studies and falls back to the homepage results', async ({ page, request, isMobile }) => {
  test.skip(!process.env.LOCAL_ADMIN_EMAIL || isMobile, 'needs LOCAL_ADMIN_* in .env; desktop only (one admin login)')
  await adminSession(request)
  const slug = `placeholder-${Date.now()}`
  const res = await request.post('/api/case-studies?locale=th', { data: { title: 'Placeholder E2E', client: 'X', slug, isPlaceholder: true } })
  expect(res.ok(), await res.text()).toBe(true)
  const id = (await res.json()).doc.id
  try {
    await page.goto('/work')
    await expect(page.locator(`main a[href$="${slug}"]`)).toHaveCount(0)
    await expect(page.locator('#work')).toHaveCount(1) // homepage results section as the fallback
  } finally {
    // the API connection sat idle during page.goto; Node may have closed it (keep-alive 5 s): retry once on a reset
    await request.delete(`/api/case-studies/${id}`).catch(() => request.delete(`/api/case-studies/${id}`))
  }
})

for (const path of ['/privacy', '/en/privacy']) {
  test(`${path} explains GA4 and how to opt out`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('main')).toContainText('Google Analytics')
    await expect(page.locator('main a[href="https://tools.google.com/dlpage/gaoptout"]')).toHaveCount(1)
  })
}

test('the lead band keeps the form readable: success title green, hint muted', async ({ page }) => {
  await page.goto('/contact?sent=1')
  await expect(page.locator('#lead .lead-done-title')).toHaveCSS('color', 'rgb(18, 160, 107)')
  await page.goto('/services/seo')
  await expect(page.locator('#lead .lead-hint')).toHaveCSS('color', 'rgb(91, 107, 130)')
})
