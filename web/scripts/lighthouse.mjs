// Mobile Lighthouse gate for the Docker stack (Task 9). Thresholds are fixed by the spec: do not relax them.
import lighthouse from 'lighthouse'
import { launch } from 'chrome-launcher'

process.env.NODE_TLS_REJECT_UNAUTHORIZED ??= '0' // Caddy's local CA for https://localhost

const base = process.env.PERF_URL || 'https://localhost'
const chrome = await launch({
  chromePath: '/usr/bin/google-chrome',
  chromeFlags: ['--headless=new', '--no-sandbox', '--ignore-certificate-errors'],
})
let ok = true
try {
  // a launch article (seeded by `npm run seed:posts`) gets the same score/CLS gate; the JS budget is a homepage rule
  for (const path of ['/', '/en', '/services/aeo', '/blog/' + encodeURIComponent('seo-คืออะไร')]) {
    // median of 5 runs (Lighthouse CI practice): single local runs swing on TBT from CPU noise
    const runs = []
    for (let i = 0; i < 5; i++) runs.push((await lighthouse(base + path, { port: chrome.port, onlyCategories: ['performance'], output: 'json' })).lhr)
    const lhr = runs.sort((x, y) => x.categories.performance.score - y.categories.performance.score)[2]
    const a = lhr.audits
    const score = Math.round(lhr.categories.performance.score * 100)
    const cls = a['cumulative-layout-shift'].numericValue
    const lcp = a['largest-contentful-paint'].numericValue
    // first-load = scripts referenced by the initial HTML; lazy chunks (mobile GSAP) are excluded by spec
    const html = await (await fetch(base + path)).text()
    const initial = new Set([...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => new URL(m[1], base + path).pathname))
    const jsKb = a['network-requests'].details.items
      .filter((i) => i.resourceType === 'Script' && initial.has(new URL(i.url).pathname))
      .reduce((s, i) => s + i.transferSize, 0) / 1024
    const tbt = a['total-blocking-time'].numericValue, fcp = a['first-contentful-paint'].numericValue, si = a['speed-index'].numericValue
    const pass = score >= 95 && cls < 0.05 && (path !== '/' || jsKb <= 150)
    ok &&= pass
    console.log(`${pass ? 'PASS' : 'FAIL'} ${decodeURIComponent(path)}  score ${score}  LCP ${(lcp / 1000).toFixed(2)}s  CLS ${cls.toFixed(3)}  JS ${jsKb.toFixed(1)} kB gz  (FCP ${(fcp / 1000).toFixed(2)}s  SI ${(si / 1000).toFixed(2)}s  TBT ${Math.round(tbt)}ms)`)
  }
} finally {
  await chrome.kill()
}
process.exit(ok ? 0 : 1)
