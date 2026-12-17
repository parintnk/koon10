import { test, expect, type Page } from '@playwright/test'
import { siteConfig } from '../../src/site.config'

const headerBottom = (page: Page) => page.locator('header').evaluate((h) => h.getBoundingClientRect().bottom)

test.describe('mobile', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only')

  test('nav hides on scroll down, shows on scroll up', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.evaluate(() => window.scrollTo(0, 600))
    await expect.poll(() => headerBottom(page)).toBeLessThanOrEqual(0)
    await page.evaluate(() => window.scrollTo(0, 400))
    await expect.poll(() => headerBottom(page)).toBeGreaterThan(0)
  })

  test('nav stays while menu open', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.locator('#menu').evaluate((el: HTMLInputElement) => (el.checked = true))
    await page.evaluate(() => window.scrollTo(0, 600))
    await page.waitForTimeout(400)
    expect(await headerBottom(page)).toBeGreaterThan(0)
  })
})

test('desktop nav never hides', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only')
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.evaluate(() => window.scrollTo(0, 600))
  await page.waitForTimeout(400)
  expect(await headerBottom(page)).toBeGreaterThan(0)
})

test('fab opens and closes on outside tap', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.locator('.fab summary').click()
  await expect(page.locator('details.fab[open]')).toHaveCount(1)
  await page.mouse.click(50, 300)
  await expect(page.locator('details.fab[open]')).toHaveCount(0)
})

test('fab links use site config', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const hrefs = await page.locator('.fab a').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
  expect(hrefs).toEqual([siteConfig.contacts.lineUrl, `tel:${siteConfig.contacts.phone}`, `mailto:${siteConfig.contacts.email}`])
})

test('no Google Fonts requests', async ({ page }) => {
  const urls: string[] = []
  page.on('request', (r) => urls.push(r.url()))
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.waitForLoadState('networkidle')
  expect(urls.filter((u) => /fonts\.(googleapis|gstatic)\.com/.test(u))).toEqual([])
})

test('tailwind tokens compiled', async ({ page }) => {
  // a utility the page really uses: production Tailwind drops unused classes
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('header a[hreflang="en"]').first()).toHaveCSS('color', 'rgb(91, 107, 130)') // --color-muted
})

for (const [base, services, privacy] of [['/blog', '/#services', '/privacy'], ['/en/blog', '/en#services', '/en/privacy']]) {
  test(`header and footer links are real pages on ${base}`, async ({ page }) => {
    await page.goto(base)
    await expect(page.locator('header .nav ul a').first()).toHaveAttribute('href', services)
    await expect(page.locator('footer .legal a').filter({ hasText: /นโยบายความเป็นส่วนตัว|Privacy/ })).toHaveAttribute('href', privacy)
    expect(await page.locator('header a[href="#"], footer a[href="#"]').count()).toBe(0)
  })
}
