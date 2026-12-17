import { expect, test } from '@playwright/test'

// fixme: Next 16.4 serves the bare __next_error__ shell for every notFound() under the dynamic [locale] root layout
// (segment not-found, route-group not-found and experimental global-not-found all tried); the chrome appears after hydration.
test.fixme('unknown paths get a server-rendered 404 with the site chrome', async ({ request }) => {
  for (const [path, lang, home] of [['/enterprise', 'th', '/'], ['/en/enterprise', 'en', '/en']]) {
    const res = await request.get(path)
    expect(res.status()).toBe(404)
    const html = await res.text()
    expect(html).toContain(`<html lang="${lang}"`)
    expect(html).toContain('<header')
    expect(html).toMatch(new RegExp(`<a[^>]+href="${home}"`))
  }
})

test('service tabs start auto-advancing after growing from phone to desktop', async ({ page, isMobile }) => {
  test.skip(isMobile, 'resizes the viewport itself')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('[data-tabs]')).toHaveClass(/static/)
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.locator('[data-tabs]')).not.toHaveClass(/static/)
  await page.locator('[data-tabs]').scrollIntoViewIfNeeded()
  expect(await page.locator('.svc-item.on .bar').evaluate((e) => getComputedStyle(e).animationName)).toBe('svcfill')
})

test('hero autoplay stays paused when a control was focused before the script ran', async ({ page }) => {
  // hold the scripts back so the keyboard focus lands first, as on a slow phone
  let release!: () => void
  const gate = new Promise<void>((r) => (release = r))
  await page.route('**/_next/static/chunks/**', async (route) => {
    await gate
    await route.continue()
  })
  await page.goto('/', { waitUntil: 'commit' }) // the scripts are held, so DOMContentLoaded waits; the HTML is enough
  await page.locator('.show .next').waitFor()
  const active = () => page.locator('.show .dots button').evaluateAll((bs) => bs.findIndex((b) => b.getAttribute('aria-current') === 'true'))
  await page.locator('.show .next').focus()
  const before = await active()
  release()
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(4000)
  expect(await active()).toBe(before)
})

test('hero autoplay pauses while a slider control has keyboard focus', async ({ page }) => {
  await page.goto('/')
  const active = () => page.locator('.show .dots button').evaluateAll((bs) => bs.findIndex((b) => b.getAttribute('aria-current') === 'true'))
  await page.locator('.show .next').focus()
  const before = await active()
  await page.waitForTimeout(4000)
  expect(await active()).toBe(before)
})
