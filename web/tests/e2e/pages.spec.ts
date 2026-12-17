import { test, expect } from '@playwright/test'
import { localizePath } from '../../src/i18n/routing'
import { STATIC_PATHS } from '../../src/i18n/pages'
import { thaiOnPage } from './helpers/thai'

// every static page, both locales; each Plan 3 task appends its paths
const PAGES = ['/blog', '/services/web-design', '/services/seo', '/services/aeo', '/pricing', '/about', '/contact', '/work', '/privacy']
// the site's own URL: the stack serves at its base URL; dev uses .env's NEXT_PUBLIC_SITE_URL
const origin = (process.env.PLAYWRIGHT_BASE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')

for (const path of PAGES) {
  for (const locale of ['th', 'en'] as const) {
    const url = localizePath(path, locale)
    test(`${url}: one h1, canonical, hreflang, breadcrumb, language switch`, async ({ page }) => {
      const res = await page.goto(url + '?website=x')
      expect(res?.status()).toBe(200)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + url)
      for (const l of ['th', 'en', 'x-default']) expect(await page.locator(`link[rel=alternate][hreflang="${l}"]`).count()).toBe(1)
      const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n')
      expect(ld).toContain('BreadcrumbList')
      if (locale === 'en') expect(await thaiOnPage(page)).toEqual([])
      const other = locale === 'th' ? 'en' : 'th'
      await expect(page.locator(`header a[hreflang="${other}"]`)).toHaveAttribute('href', localizePath(path, other))
    })
  }
}

test('sitemap lists every static page in both locales', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  for (const p of STATIC_PATHS) for (const l of ['th', 'en'] as const) {
    const u = localizePath(p, l)
    expect(xml, u).toContain(`<loc>${origin}${u === '/' ? '' : u}</loc>`)
  }
})
