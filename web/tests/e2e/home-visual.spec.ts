import { test, expect, type Page } from '@playwright/test'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'

// Pixel parity with the approved prototype (site/index.html), section by section.
const PROTO = 'http://localhost:5510/'
const SECTIONS = ['.hero', '#services', '#aeo', '#how', '#work', '#plans', '#faq', '.final', 'footer']

async function prep(page: Page, url: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.addStyleTag({ content: '.fab, header { visibility: hidden !important } *{transition:none!important;animation:none!important}' })
}

function pad(img: PNG, w: number, h: number) {
  const out = new PNG({ width: w, height: h })
  PNG.bitblt(img, out, 0, 0, Math.min(img.width, w), Math.min(img.height, h), 0, 0)
  return out
}

function ratio(a: Buffer, b: Buffer) {
  const A = PNG.sync.read(a), B = PNG.sync.read(b)
  const w = Math.max(A.width, B.width), h = Math.max(A.height, B.height)
  const diff = pixelmatch(pad(A, w, h).data, pad(B, w, h).data, null, w, h, { threshold: 0.2 })
  return diff / (w * h)
}

test('homepage matches the prototype per section', async ({ browser }, info) => {
  test.setTimeout(120_000)
  const vp = info.project.use.viewport!
  const proto = await (await browser.newContext({ viewport: vp })).newPage()
  const app = await (await browser.newContext({ viewport: vp, baseURL: info.project.use.baseURL })).newPage()
  await prep(proto, PROTO)
  await prep(app, '/')
  const results: Record<string, number> = {}
  for (const sel of SECTIONS) {
    // scrolling in starts lazy images; under load the shot could beat them (flaked #services up to 0.032)
    for (const p of [proto, app]) {
      await p.locator(sel).first().scrollIntoViewIfNeeded()
      await p.locator(sel).first().evaluate((el) => Promise.all([...el.querySelectorAll('img')].map((i) => (i.loading = 'eager', i.decode().catch(() => {})))))
    }
    const [a, b] = [await proto.locator(sel).first().screenshot(), await app.locator(sel).first().screenshot()]
    results[sel] = Number(ratio(a, b).toFixed(4))
  }
  console.log(info.project.name, results)
  for (const [sel, r] of Object.entries(results)) expect(r, sel).toBeLessThan(0.03)
})
