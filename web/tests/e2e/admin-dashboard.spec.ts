import { expect, test } from '@playwright/test'
import { adminSession, editorSession } from './helpers/admin'
import { deleteLeads, hasDb, insertLead } from './helpers/db'

test.skip(!hasDb, 'needs the dev database')
test.skip(({ isMobile }) => isMobile, 'admin is a desktop tool')

const HEADINGS = ['ลูกค้าใหม่ต่อสัปดาห์', 'ลูกค้าแยกตามบริการ', 'หน้าที่ลูกค้ามาจาก', 'รอติดต่อกลับ']
const tag = `dash${Date.now()}`

test.beforeAll(async () => {
  // services no other spec submits, so parallel lead tests cannot change the ranking
  for (const service of ['bundle', 'bundle', 'unsure'])
    await insertLead({ name: `E2E ${tag} ${service}`, email: `e2e-${tag}-${Math.random().toString(36).slice(2, 6)}@k10.test`, service, sourcePath: '/e2e-dash' })
})
test.afterAll(async () => {
  await deleteLeads(`e2e-${tag}-%`)
})

test('admin sees the four lead widgets with seeded data', async ({ page }) => {
  await adminSession(page.request)
  await page.goto('/admin')
  for (const h of HEADINGS) await expect(page.getByRole('heading', { name: h })).toBeVisible()
  const follow = page.locator('[data-widget="follow-up"]')
  await expect(follow.getByText(`E2E ${tag} unsure`)).toBeVisible()
  await expect(follow.getByRole('link', { name: `E2E ${tag} unsure` })).toHaveAttribute('href', /\/admin\/collections\/leads\/\d+$/)
  const services = await page.locator('[data-widget="by-service"] [data-key]').evaluateAll((els) => els.map((e) => e.getAttribute('data-key')))
  expect(services.indexOf('bundle')).toBeLessThan(services.indexOf('unsure'))
  await expect(page.locator('[data-widget="sources"]').getByText('/e2e-dash')).toBeVisible()
})

test('editor sees no lead widgets and cannot read leads', async ({ browser, page }) => {
  await adminSession(page.request)
  const ctx = await browser.newContext()
  const editor = await ctx.newPage()
  await editorSession(page.request, editor.request)
  await editor.goto('/admin')
  await expect(editor.locator('.dashboard')).toBeVisible({ timeout: 20_000 }) // first /admin render compiles in dev
  for (const h of HEADINGS) await expect(editor.getByRole('heading', { name: h })).toHaveCount(0)
  expect((await editor.request.get('/api/leads')).status()).toBe(403)
  await ctx.close()
})
