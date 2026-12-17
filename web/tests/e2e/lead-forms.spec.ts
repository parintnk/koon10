import { expect, test, type Page } from '@playwright/test'
import { deleteLeads, hasDb, leadsByEmail } from './helpers/db'

test.skip(!hasDb, 'needs the dev database')
test.afterAll(async () => {
  await deleteLeads('e2e-%@k10.test')
})

const mail = (tag: string) => `e2e-${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@k10.test`

async function openStep2(page: Page, path = '/') {
  await page.goto(path, { waitUntil: 'networkidle' })
  await page.locator('#site').fill('example.com')
  await page.locator('.hero-form button').first().click()
  const dlg = page.getByRole('dialog')
  await expect(dlg).toBeVisible()
  return dlg
}

test('step 1 alone stores nothing; step 2 stores one lead with context', async ({ page }) => {
  const email = mail('step')
  await page.goto('/?utm_source=fb&utm_medium=cpc&utm_campaign=launch', { waitUntil: 'networkidle' })
  const dlg = await openStep2(page) // UTM kept in sessionStorage across the navigation
  expect(await leadsByEmail(email)).toHaveLength(0)
  await expect(dlg.getByLabel(/เว็บไซต์/)).toHaveValue('example.com')
  await expect(dlg.getByLabel(/ชื่อ/)).toBeFocused()
  await dlg.getByLabel(/ชื่อ/).fill('E2E')
  await dlg.getByLabel(/อีเมล/).fill(email)
  await dlg.getByLabel(/บริการ/).selectOption('aeo')
  await dlg.getByRole('checkbox').check()
  await page.waitForTimeout(3100) // minimum fill time
  await dlg.getByRole('button', { name: /ส่ง/ }).dblclick() // Review Focus 5
  await expect(dlg.getByText(/ขอบคุณ/)).toBeVisible()
  const rows = await leadsByEmail(email)
  expect(rows).toHaveLength(1)
  expect(rows[0]).toMatchObject({
    locale: 'th', source_path: '/', utm_source: 'fb', utm_medium: 'cpc', utm_campaign: 'launch',
    website: 'https://example.com', service: 'aeo', status: 'new', consent: true,
  })
})

test('consent and contact are required', async ({ page }) => {
  const dlg = await openStep2(page)
  await dlg.getByLabel(/ชื่อ/).fill('E2E')
  await dlg.getByLabel(/บริการ/).selectOption('seo')
  await dlg.getByRole('checkbox').check()
  await page.waitForTimeout(3100)
  await dlg.getByRole('button', { name: /ส่ง/ }).click()
  await expect(dlg.getByText(/อีเมลหรือเบอร์โทร/)).toBeVisible()
  await expect(dlg.getByText(/ขอบคุณ/)).toHaveCount(0)
})

test('/en step 2 stores locale en and shows English copy only', async ({ page }) => {
  const email = mail('en')
  const dlg = await openStep2(page, '/en')
  expect(await dlg.innerText()).not.toMatch(/[ก-ฺเ-๛]/)
  await dlg.getByLabel(/name/i).fill('E2E')
  await dlg.getByLabel(/email/i).fill(email)
  await dlg.getByLabel(/service/i).selectOption('seo')
  await dlg.getByRole('checkbox').check()
  await page.waitForTimeout(3100)
  await dlg.getByRole('button', { name: /send/i }).click()
  await expect(dlg.getByText(/thank/i)).toBeVisible()
  expect((await leadsByEmail(email))[0]).toMatchObject({ locale: 'en', source_path: '/en' })
})

test('a dropped connection keeps the typed answers and a retry stores one lead', async ({ page }) => {
  const email = mail('net')
  const dlg = await openStep2(page)
  await dlg.getByLabel(/ชื่อ/).fill('E2E Net')
  await dlg.getByLabel(/อีเมล/).fill(email)
  await dlg.getByLabel(/บริการ/).selectOption('seo')
  await dlg.getByRole('checkbox').check()
  await page.waitForTimeout(3100)
  let drop = true
  await page.route('**/*', (r) => (drop && r.request().method() === 'POST' && r.request().headers()['next-action'] ? r.abort('internetdisconnected') : r.fallback()))
  await dlg.getByRole('button', { name: /ส่ง/ }).click()
  await expect(dlg.getByRole('alert')).toBeVisible()
  await expect(dlg.getByLabel(/ชื่อ/)).toHaveValue('E2E Net')
  await expect(dlg.getByLabel(/อีเมล/)).toHaveValue(email)
  drop = false
  await dlg.getByRole('button', { name: /ส่ง/ }).click()
  await expect(dlg.getByText(/ขอบคุณ/)).toBeVisible({ timeout: 15_000 })
  expect(await leadsByEmail(email)).toHaveLength(1)
})

test('mobile: step 2 is a bottom sheet that Esc closes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile layout')
  const dlg = await openStep2(page)
  const box = (await dlg.boundingBox())!
  expect(Math.round(box.y + box.height)).toBe(844)
  await page.keyboard.press('Escape')
  await expect(dlg).toBeHidden()
})

test('desktop: step 2 opens inline below the form', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout')
  const dlg = await openStep2(page)
  const form = (await page.locator('.hero-form').first().boundingBox())!
  const box = (await dlg.boundingBox())!
  expect(box.y).toBeGreaterThan(form.y + form.height - 1)
  expect(await dlg.evaluate((el) => getComputedStyle(el).position)).not.toBe('fixed')
})

test.describe('with NEXT_PUBLIC_GA_ID', () => {
  test('generate_lead fires once per submit', async ({ page }) => {
    test.skip(!!process.env.PLAYWRIGHT_BASE_URL, 'needs the :3001 GA dev server')
    await page.route('**/gtag/js**', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }))
    const dlg = await openStep2(page, 'http://localhost:3001/')
    await dlg.getByLabel(/ชื่อ/).fill('E2E')
    await dlg.getByLabel(/อีเมล/).fill(mail('ga'))
    await dlg.getByLabel(/บริการ/).selectOption('seo')
    await dlg.getByRole('checkbox').check()
    await page.waitForTimeout(3100)
    await dlg.getByRole('button', { name: /ส่ง/ }).dblclick()
    // the :3001 dev server compiles the server action on first use; slow under the full parallel suite
    await expect(dlg.getByText(/ขอบคุณ/)).toBeVisible({ timeout: 20_000 })
    await page.waitForTimeout(500)
    const leads = await page.evaluate(() =>
      ((window as unknown as { dataLayer?: IArguments[] }).dataLayer ?? [])
        .map((a) => Array.from(a)).filter((a) => a[0] === 'event' && a[1] === 'generate_lead').map((a) => a[2]))
    expect(leads).toEqual([{ service: 'seo', locale: 'th' }])
  })
})

test('a form already on the landing page keeps the UTM of that first visit', async ({ page }) => {
  const email = mail('utm-landing')
  await page.goto('/en/services/seo?utm_source=x&utm_medium=y&utm_campaign=z', { waitUntil: 'networkidle' })
  const form = page.locator('main form.lead-form')
  await form.locator('[name="name"]').fill('E2E UTM')
  await form.locator('[name="email"]').fill(email)
  await form.locator('[name="consent"]').check()
  await page.waitForTimeout(3100)
  await form.locator('button[type="submit"]').click()
  await expect(page.getByRole('status')).toBeVisible()
  expect((await leadsByEmail(email))[0]).toMatchObject({ locale: 'en', source_path: '/en/services/seo', utm_source: 'x', utm_medium: 'y', utm_campaign: 'z' })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  async function fillFull(page: Page, email: string) {
    const form = page.locator('main form.lead-form')
    await form.scrollIntoViewIfNeeded() // html has smooth scrolling: let it settle before clicking
    await page.waitForTimeout(800)
    await form.locator('[name="name"]').fill('E2E NoJS')
    await form.locator('[name="email"]').fill(email)
    await form.locator('[name="service"]').selectOption('seo')
    // keyboard, not clicks: on the mobile project floating UI can sit over the box, and JS is off
    const consent = form.locator('[name="consent"]')
    await consent.focus()
    await page.keyboard.press('Space')
    await expect(consent).toBeChecked()
    await page.waitForTimeout(3100)
    await form.locator('[name="name"]').press('Enter')
  }

  test('/contact posts, shows success and stores one lead', async ({ page }) => {
    const email = mail('nojs-contact')
    await page.goto('/contact')
    await fillFull(page, email)
    await expect(page).toHaveURL(/\/contact\?sent=1$/)
    await expect(page.getByRole('status')).toBeVisible()
    expect(await leadsByEmail(email)).toHaveLength(1)
  })

  test('/services/seo posts and stores the page it came from', async ({ page }) => {
    const email = mail('nojs-seo')
    await page.goto('/services/seo')
    await fillFull(page, email)
    await expect(page).toHaveURL(/\/contact\?sent=1$/)
    const rows = await leadsByEmail(email)
    expect(rows).toHaveLength(1)
    expect(rows[0].source_path).toBe('/services/seo')
  })

  test('a refused post keeps what was typed and where it came from', async ({ page }) => {
    const email = mail('nojs-keep')
    await page.goto('/services/seo')
    const form = page.locator('main form.lead-form')
    await form.scrollIntoViewIfNeeded()
    await page.waitForTimeout(800)
    await form.locator('[name="name"]').fill('E2E NoJS keep')
    await form.locator('[name="message"]').fill('ร้านกาแฟ อยากติดหน้าแรก')
    await form.locator('[name="service"]').selectOption('seo')
    await form.locator('[name="consent"]').focus()
    await page.keyboard.press('Space')
    await page.waitForTimeout(3100)
    await form.locator('[name="name"]').press('Enter') // no email or phone: the server refuses
    await expect(page).toHaveURL(/\/contact\?error=fields/)
    const again = page.locator('main form.lead-form')
    await expect(again.locator('[name="name"]')).toHaveValue('E2E NoJS keep')
    await expect(again.locator('[name="message"]')).toHaveValue('ร้านกาแฟ อยากติดหน้าแรก')
    await expect(again.locator('[name="service"]')).toHaveValue('seo')
    await again.locator('[name="email"]').fill(email)
    await again.locator('[name="consent"]').focus()
    await page.keyboard.press('Space')
    await page.waitForTimeout(3100)
    await again.locator('[name="name"]').press('Enter')
    await expect(page).toHaveURL(/\/contact\?sent=1$/)
    const rows = await leadsByEmail(email)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ source_path: '/services/seo', message: 'ร้านกาแฟ อยากติดหน้าแรก' })
  })

  test('homepage step 1 lands on /contact with the URL prefilled', async ({ page }) => {
    await page.goto('/')
    await page.locator('#site').fill('example.com')
    await page.locator('.hero-form button').first().click()
    await expect(page).toHaveURL(/\/contact\?website=example\.com/)
    await expect(page.locator('main form [name="website"]')).toHaveValue('example.com')
  })
})
