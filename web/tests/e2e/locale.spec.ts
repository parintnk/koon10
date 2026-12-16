import { test, expect } from '@playwright/test'

test('/ is Thai', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'th')
})

test('/en is English', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('/th redirects 301 to /', async ({ request }) => {
  const res = await request.get('/th', { maxRedirects: 0 })
  expect(res.status()).toBe(301)
  expect(new URL(res.headers()['location'], 'http://x').pathname).toBe('/')
})

test('/enterprise is a Thai 404', async ({ page }) => {
  const res = await page.goto('/enterprise')
  expect(res?.status()).toBe(404)
  await expect(page.locator('html')).toHaveAttribute('lang', 'th')
})
