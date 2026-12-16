import { test, expect, type Page } from '@playwright/test'

for (const path of ['/', '/en']) {
  test(`${path} has canonical, hreflang and org JSON-LD`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('link[rel=canonical]')).toHaveCount(1)
    const langs = await page.locator('link[rel=alternate][hreflang]').evaluateAll((els) => els.map((e) => e.getAttribute('hreflang')).sort())
    expect(langs).toEqual(['en', 'th', 'x-default'])
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents()
    expect(ld.join('')).toContain('ProfessionalService')
  })
}

test('robots.txt blocks admin and allows AI bots', async ({ request }) => {
  const txt = await (await request.get('/robots.txt')).text()
  expect(txt).toContain('Disallow: /admin')
  expect(txt).toContain('User-Agent: GPTBot')
})

test('llms.txt and sitemap are served', async ({ request }) => {
  const llms = await request.get('/llms.txt')
  expect(llms.status()).toBe(200)
  expect(await llms.text()).toContain('AEO')
  const sm = await (await request.get('/sitemap.xml')).text()
  expect(sm).toContain('hreflang="en"')
})

const thaiOnPage = (page: Page) => page.evaluate(() => {
  const clone = document.body.cloneNode(true) as HTMLElement
  clone.querySelectorAll('script, [hreflang]').forEach((e) => e.remove())
  return clone.innerText.match(/[ก-ฺเ-๛]+/g) ?? []
})

test('/en is a real English page', async ({ page }) => {
  await page.goto('/')
  const thTitle = await page.title()
  await page.goto('/en')
  expect(await page.title()).not.toBe(thTitle)
  expect(await thaiOnPage(page)).toEqual([])
})

test('seeded English article has no Thai', async ({ page }) => {
  const res = await page.goto('/en/blog/what-is-seo')
  test.skip(res?.status() === 404, 'launch articles not seeded (npm run seed:posts)')
  expect(await thaiOnPage(page)).toEqual([])
})

test('every article linked from the blog index opens', async ({ page, request }) => {
  for (const index of ['/blog', '/en/blog']) {
    await page.goto(index)
    const hrefs = [...new Set(await page.locator('main a[href*="/blog/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!)))]
    for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200)
  }
})
