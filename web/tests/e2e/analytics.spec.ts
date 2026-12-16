import { test, expect, type Page } from '@playwright/test'

const GA_SERVER = 'http://localhost:3001'

test('no GA requests without NEXT_PUBLIC_GA_ID', async ({ page }) => {
  const urls: string[] = []
  page.on('request', (r) => urls.push(r.url()))
  await page.goto('/', { waitUntil: 'networkidle' })
  expect(urls.filter((u) => u.includes('googletagmanager.com'))).toEqual([])
})

test.describe('with NEXT_PUBLIC_GA_ID', () => {
  const events = (page: Page) =>
    page.evaluate(() => ((window as unknown as { dataLayer?: IArguments[] }).dataLayer ?? [])
      .map((a) => Array.from(a)).filter((a) => a[0] === 'event').map((a) => [a[1], a[2]]))

  test.beforeEach(async ({ page }) => {
    await page.route('**/gtag/js**', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }))
    await page.goto(GA_SERVER + '/', { waitUntil: 'networkidle' })
  })

  test('LINE fab click is tracked', async ({ page }) => {
    await page.context().route('https://line.me/**', (r) => r.abort())
    await page.locator('.fab summary').click()
    await page.locator('.fab a.line').click({ modifiers: [] , noWaitAfter: true })
    await expect.poll(() => events(page)).toContainEqual(['contact_click', { channel: 'line' }])
  })

  test('hero URL submit is tracked', async ({ page }) => {
    await page.locator('#site').fill('example.com')
    await page.locator('.hero-form button').first().click()
    await expect.poll(() => events(page)).toContainEqual(['audit_url_submit', { locale: 'th' }])
  })
})
