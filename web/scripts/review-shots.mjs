// Full-page review screenshots. Usage: node scripts/review-shots.mjs <outDir> [path@width ...]
// With no paths: every new Plan 3 page in Thai at 390 and 1440, plus two English pages at 1440.
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const base = (process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000').replace(/\/$/, '')
const [out = 'docs/review/plan-3', ...args] = process.argv.slice(2)
const PAGES = ['/services/web-design', '/services/seo', '/services/aeo', '/pricing', '/about', '/contact', '/work', '/privacy', '/blog']
const jobs = args.length ? args.map((a) => a.split('@')) : [
  ...PAGES.flatMap((p) => [[p, '390'], [p, '1440']]),
  ['/en/services/aeo', '1440'], ['/en/contact', '1440'],
]
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome' })
for (const [path, width] of jobs) {
  const page = await browser.newPage({ viewport: { width: +width, height: 900 }, ignoreHTTPSErrors: true })
  await page.goto(base + path, { waitUntil: 'networkidle' })
  const name = (path.replace(/^\//, '').replace(/\//g, '-') || 'home') + `-${width}.png`
  await page.screenshot({ path: `${out}/${name}`, fullPage: true })
  await page.close()
  console.log(name)
}
await browser.close()
