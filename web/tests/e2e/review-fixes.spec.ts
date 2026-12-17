import { test, expect } from '@playwright/test'

test('look-alike prefixes reach the Thai routing (proxy matcher)', async ({ request }) => {
  for (const p of ['/apis', '/administration']) {
    const r = await request.get(p, { maxRedirects: 0 })
    expect(r.headers()['x-middleware-rewrite'] ?? '', p).toContain('/th' + p)
  }
})

test('Thai nav hash links work from sub-pages', async ({ page }) => {
  await page.goto('/some-thai-subpage', { waitUntil: 'networkidle' })
  const hrefs = await page.locator('header .nav a[href*="#"], footer a[href*="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))
  expect(hrefs.length).toBeGreaterThan(3)
  for (const h of hrefs) if (h !== '#') expect(h, h).toMatch(/^\/(en)?#/)
})

test('without JS, every service body is readable on desktop', async ({ browser }, info) => {
  test.skip(!!info.project.use.isMobile, 'desktop only (mobile already shows all bodies)')
  const ctx = await browser.newContext({ ...info.project.use, javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/')
  for (const p of await page.locator('#services .svc-body').all()) { // the clipping container, not its content
    await p.scrollIntoViewIfNeeded()
    expect((await p.boundingBox())?.height ?? 0).toBeGreaterThan(40)
  }
  await ctx.close()
})

test('canonical origin is the served origin (production stack)', async ({ page, baseURL }) => {
  test.skip(!process.env.PLAYWRIGHT_BASE_URL, 'production stack only')
  await page.goto('/')
  expect(await page.locator('link[rel=canonical]').getAttribute('href')).toMatch(new RegExp('^' + new URL(baseURL!).origin))
})

test('a missing media file is not cached for a day (Caddy only caches successful files)', async ({ request }) => {
  test.skip(!process.env.PLAYWRIGHT_BASE_URL?.startsWith('https'), 'Caddy (production stack) only')
  const r = await request.get('/api/media/file/e2e-does-not-exist.webp')
  expect(r.status()).toBeGreaterThanOrEqual(400)
  expect(r.headers()['cache-control'] ?? '').not.toContain('max-age=86400')
})
