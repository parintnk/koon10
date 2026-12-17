import { expect, request as pwRequest, test, type APIRequestContext } from '@playwright/test'
import { adminSession } from './helpers/admin'

// seeds through the admin REST API only, so it also runs against the production stack (PLAYWRIGHT_BASE_URL)
test.skip(!process.env.LOCAL_ADMIN_EMAIL, 'needs LOCAL_ADMIN_* in .env')
test.skip(({ isMobile }) => isMobile, 'content checks run once')

let api: APIRequestContext
const ids: number[] = []
let thA = '', enA = '', thB = ''
const enc = encodeURIComponent

async function create(locale: 'th' | 'en', data: object, id?: number) {
  const res = id
    ? await api.patch(`/api/posts/${id}?locale=${locale}`, { data })
    : await api.post(`/api/posts?locale=${locale}`, { data })
  if (!res.ok()) throw new Error(`${id ? "PATCH" : "POST"} ${locale} ${res.status()} ${await res.text()}`)
  return (await res.json()).doc.id as number
}

test.beforeAll(async ({ baseURL }, info) => {
  if (info.project.use.isMobile) return // hooks still run for skipped projects
  const p = info.project.name
  thA = `ทดสอบ-seo-${p}`
  enA = `test-seo-${p}`
  thB = `เฉพาะไทย-${p}`
  api = await pwRequest.newContext({ baseURL })
  await adminSession(api)
  for (const [locale, slug] of [['th', thA], ['en', enA], ['th', thB]]) {
    // leftovers from an interrupted run
    const { docs } = await (await api.get(`/api/posts?locale=${locale}&draft=true&where[slug][equals]=${enc(slug)}`)).json()
    for (const d of docs ?? []) await api.delete(`/api/posts/${d.id}`)
  }
  const faq = [{ question: 'คำถามหนึ่ง', answer: 'คำตอบหนึ่ง' }, { question: 'คำถามสอง', answer: 'คำตอบสอง' }]
  const a = await create('th', { title: `บทความทดสอบ ${p}`, slug: thA, excerpt: 'สรุปสั้น', publishedAt: '2026-12-01T00:00:00Z', faq, _status: 'published' })
  await create('en', { title: `Test post ${p}`, slug: enA, excerpt: 'Short summary', faq: [{ question: 'Q one', answer: 'A one' }], _status: 'published' }, a)
  const b = await create('th', { title: `ไทยอย่างเดียว ${p}`, slug: thB, excerpt: 'มีแต่ภาษาไทย', publishedAt: '2026-11-01T00:00:00Z', _status: 'published' })
  ids.push(a, b)
})

test.afterAll(async () => {
  if (!api) return
  for (const id of ids) await api.delete(`/api/posts/${id}`)
  await api.dispose()
})


test('Thai slug renders percent-encoded with a matching canonical and no redirect', async ({ page, request }) => {
  // HTTP-level check: Chromium reports its own internal 307 on a context's first navigation
  expect((await request.get(`/blog/${enc(thA)}`, { maxRedirects: 0 })).status()).toBe(200)
  const res = await page.goto(`/blog/${enc(thA)}`)
  expect(res?.status()).toBe(200)
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
  expect(canonical).toBe(page.url()) // Review Focus 3
  await expect(page.locator('h1')).toHaveCount(1)
  const types = await page.locator('script[type="application/ld+json"]').evaluateAll((els) =>
    els.map((e) => JSON.parse(e.textContent || '{}')['@type']).flat())
  expect(types).toEqual(expect.arrayContaining(['Article', 'BreadcrumbList', 'FAQPage']))
  await expect(page.locator('article details')).toHaveCount(2)
})

test('English post pairs with the Thai one through hreflang and the language switch', async ({ page }) => {
  await page.goto(`/en/blog/${enA}`)
  expect(await page.locator('link[rel="alternate"][hreflang="th"]').getAttribute('href')).toMatch(new RegExp(`/blog/${enc(thA)}$`))
  await page.goto(`/blog/${enc(thA)}`, { waitUntil: 'networkidle' })
  await expect(page.locator('a[hreflang="en"][lang="en"]').first()).toHaveAttribute('href', `/en/blog/${enA}`)
})

test('a Thai-only post has no English page, listing, sitemap entry or dead language link', async ({ page, request }) => {
  expect((await page.goto(`/en/blog/${enc(thB)}`))?.status()).toBe(404) // Review Focus 4
  await page.goto('/en/blog')
  await expect(page.getByText(`ไทยอย่างเดียว`)).toHaveCount(0)
  await expect(page.locator(`main a[href="/en/blog/${enA}"]`).first()).toBeVisible()
  const xml = await (await request.get('/sitemap.xml')).text()
  expect(xml).toContain(`/blog/${enc(thB)}`)
  expect(xml).not.toContain(`/en/blog/${enc(thB)}`)
  await page.goto(`/blog/${enc(thB)}`, { waitUntil: 'networkidle' })
  await expect(page.locator('a[hreflang="en"][lang="en"]').first()).toHaveAttribute('href', '/en/blog')
})

test('Thai blog index lists both posts newest first', async ({ page }) => {
  await page.goto('/blog')
  const hrefs = await page.locator('main a[href^="/blog/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
  expect(hrefs.indexOf(`/blog/${enc(thA)}`)).toBeLessThan(hrefs.indexOf(`/blog/${enc(thB)}`))
  await expect(page.locator('h1')).toHaveCount(1)
})

test('blog index shows each post as a card with date and excerpt', async ({ page }) => {
  await page.goto('/blog')
  const card = page.locator('main ul > li').filter({ has: page.locator(`a[href="/blog/${enc(thA)}"]`) })
  await expect(card).toHaveCount(1)
  await expect(card.locator('time')).toHaveCount(1)
  await expect(card.locator('p')).not.toHaveCount(0)
})

test('the post CTA leads to /contact', async ({ page }) => {
  await page.goto(`/blog/${enc(thA)}`)
  await expect(page.locator('main aside a[href="/contact"]')).toHaveCount(1)
  await expect(page.locator('main a[href="/#audit"]')).toHaveCount(0)
})

test('editing a post updates the live page', async ({ page }, info) => {
  const title = `แก้แล้ว ${info.project.name} ${Date.now()}`
  await create('th', { title }, ids[0])
  await expect.poll(async () => {
    await page.goto(`/blog/${enc(thA)}`)
    return page.locator('h1').innerText()
  }, { timeout: 10_000 }).toBe(title)
})

test('publishing the English version later clears its earlier 404', async ({ page }, info) => {
  const n = `${info.project.name}-${Date.now()}`
  const id = await create('th', { title: `ภายหลัง ${n}`, slug: `ภายหลัง-${n}`, excerpt: 'ไทยก่อน', publishedAt: '2026-10-01T00:00:00Z', _status: 'published' })
  ids.push(id)
  expect((await page.goto(`/en/blog/later-${n}`))?.status()).toBe(404) // a visitor (or crawler) hits it while still Thai-only
  await create('en', { title: 'Published later', slug: `later-${n}`, excerpt: 'Now in English', _status: 'published' }, id)
  await expect.poll(async () => (await page.goto(`/en/blog/later-${n}`))?.status(), { timeout: 10_000 }).toBe(200)
})

test('a long random slug 404s on blog and work', async ({ request }) => {
  const junk = Array.from({ length: 200 }, (_, i) => 'abcdefghij_~.'[i % 13]).join('')
  expect((await request.get(`/blog/${junk}`)).status()).toBe(404)
  expect((await request.get(`/work/${junk}`)).status()).toBe(404)
})

test('unknown slugs and placeholder case studies 404', async ({ page }) => {
  expect((await page.goto('/blog/no-such-post'))?.status()).toBe(404)
  expect((await page.goto('/work/no-such-case'))?.status()).toBe(404)
})
