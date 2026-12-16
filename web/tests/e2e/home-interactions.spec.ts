import { test, expect, type Page } from '@playwright/test'

const tops = (page: Page) => page.locator('.svc-item').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)))

test.describe('mobile', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only')

  test('cards stack on scroll', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.locator('#services').scrollIntoViewIfNeeded()
    await expect(page.locator('[data-tabs].svc-gsap')).toHaveCount(1)
    const { start, track } = await page.evaluate(() => {
      const s = document.querySelector('.svc-stick')!
      const pinned = s.parentElement!.classList.contains('pin-spacer') ? s.parentElement! : s
      return { start: pinned.getBoundingClientRect().top + scrollY - 84, track: innerHeight * 1.15 * 2 }
    })
    for (const [f, check] of [
      [0.5, (t: number[]) => { expect(Math.abs(t[0] - 84)).toBeLessThan(5); expect(Math.abs(t[1] - 84)).toBeLessThan(5); expect(t[2]).toBeGreaterThan(300) }],
      [1.0, (t: number[]) => t.forEach((v) => expect(Math.abs(v - 84)).toBeLessThan(6))],
    ] as const) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), start + track * f)
      await page.waitForTimeout(400)
      check(await tops(page))
    }
  })

  test('resize across breakpoint leaves no GSAP on desktop', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.locator('#services').scrollIntoViewIfNeeded()
    await expect(page.locator('[data-tabs].svc-gsap')).toHaveCount(1)
    await page.setViewportSize({ width: 1440, height: 900 })
    await expect(page.locator('[data-tabs].svc-gsap')).toHaveCount(0)
    await expect(page.locator('.pin-spacer')).toHaveCount(0)
    const transforms = await page.locator('.svc-item').evaluateAll((els) => els.map((e) => getComputedStyle(e).transform))
    for (const t of transforms) expect(t).toBe('none')
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.locator('[data-tabs].svc-gsap')).toHaveCount(1)
  })
})

test.describe('desktop', () => {
  test.skip(({ isMobile }) => !!isMobile, 'desktop only')

  test('tabs follow scroll', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const { pinTop, dist, stickTop } = await page.evaluate(() => {
      const pin = document.querySelector<HTMLElement>('.svc-pin')!, stick = pin.firstElementChild as HTMLElement
      return { pinTop: pin.getBoundingClientRect().top + scrollY, dist: pin.offsetHeight - stick.offsetHeight, stickTop: parseFloat(getComputedStyle(stick).top) }
    })
    const active = () => page.locator('.svc-item').evaluateAll((els) => els.findIndex((e) => e.classList.contains('on')))
    for (const [k, want] of [[0.15, 0], [0.5, 1], [0.85, 2]] as const) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), pinTop - stickTop + dist * k)
      await expect.poll(active).toBe(want)
    }
  })

  test('gsap never loaded', async ({ page }) => {
    // Turbopack dev preloads async chunks; the bundle claim is only meaningful against `next start`.
    test.skip(!process.env.PLAYWRIGHT_BASE_URL, 'run against a production server (PLAYWRIGHT_BASE_URL)')
    const urls: string[] = []
    page.on('request', (r) => urls.push(r.url()))
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.locator('#services').scrollIntoViewIfNeeded()
    await page.waitForTimeout(500)
    expect(urls.filter((u) => /gsap|ScrollTrigger/i.test(u))).toEqual([])
    expect(await page.evaluate(() => 'gsap' in window)).toBe(false)
  })
})

for (const mode of ['nojs', 'reduced'] as const) {
  test(`${mode}: services, first slide and FAQ readable`, async ({ browser }, info) => {
    const ctx = await browser.newContext({ ...info.project.use, javaScriptEnabled: mode !== 'nojs', reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' })
    const page = await ctx.newPage()
    await page.goto('/', { waitUntil: 'networkidle' })
    const targets = ['.svc-item .svc-tab .t', '.slide[data-pos="0"] img', '#faq summary']
    for (const sel of targets) {
      for (const el of await page.locator(sel).all()) {
        await el.scrollIntoViewIfNeeded()
        const ok = await el.evaluate((e) => {
          const r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
          return r.width > 0 && !!hit && (e === hit || e.contains(hit) || hit.contains(e))
        })
        expect(ok, sel).toBe(true)
      }
    }
    await ctx.close()
  })
}

test('hero slider advances', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.locator('.dots button').nth(2).click()
  await expect(page.locator('.dots button').nth(2)).toHaveAttribute('aria-current', 'true')
  await expect(page.locator('.cap b')).toHaveText('Brightline Dental')
})

test('chat toggle', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.locator('.seg button[data-m="without"]').click()
  await expect(page.locator('.chat')).toHaveAttribute('data-mode', 'without')
})
