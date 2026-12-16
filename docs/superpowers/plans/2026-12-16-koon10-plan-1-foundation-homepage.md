# Koon10 Plan 1: Foundation and Bilingual Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the Next.js + Payload + PostgreSQL app and port the approved homepage
into it pixel-for-pixel, in Thai (`/`) and English (`/en`). The result includes:
- the SEO base: metadata, hreflang, sitemap, robots, JSON-LD, llms.txt;
- GA4;
- a local production Docker stack.

**Architecture:**
- **One app:** a single Next.js App Router app with Payload mounted at `/admin`.
- **Routing:** public pages live under `app/(frontend)/[locale]`. Middleware rewrites
  unprefixed paths to `th` and 301-redirects `/th/*`.
- **Homepage:** Server Components rendering the ported CSS, with small Client
  Components for the interactions.
- **Copy:** in JSON dictionaries.

**Tech Stack:** Next.js (the version the current `create-payload-app` blank template
pins), Payload 3, `@payloadcms/db-postgres`, PostgreSQL 16, TypeScript, Vitest,
Playwright, Tailwind CSS v4 (`@tailwindcss/postcss`), GSAP 3.15 (vendored, lazy), Docker Compose, Caddy.

**Spec:** `docs/superpowers/specs/2026-12-16-koon10-nextjs-site-design.md`

**This is plan 1 of 3:**
- **Plan 2:** CMS collections, leads with the two-step form, admin dashboard, blog
  and case-study rendering.
- **Plan 3:** new pages (services, pricing, about, contact, work, privacy). It is
  written after the owner approves the prototypes (★ in spec).

## Global Constraints

- **Location:**
  - the app lives in `web/` at the repo root `/home/liwei/Projects/koon10`;
  - `site/index.html` stays untouched as the visual source of truth.
- **Locales:**
  - `th` (default, no URL prefix) and `en` (prefix `/en`);
  - `/th/*` gets a 301 redirect to the unprefixed URL;
  - no redirects based on browser language.
- **Images:**
  - served as WebP only: `images.formats: ['image/webp']`;
  - every `<img>` has explicit dimensions;
  - only the hero (LCP) image is `priority`.
- **Fonts:** Noto Sans Thai through `next/font`. Zero requests to
  `fonts.googleapis.com` / `fonts.gstatic.com` at runtime.
- **CSS:** Tailwind v4. Brand tokens (navy, green, font) live in `@theme` in
  `global.css`. The homepage's ported class CSS sits in `@layer components` of the
  same file so it keeps pixel parity; new markup (Plan 2/3) uses utilities.
- **Animation:** simple transitions and keyframes stay CSS. GSAP is only for
  scroll-linked/complex motion (the mobile service cards), loaded only by dynamic
  `import()` at viewport ≤900px. It is never in the desktop bundle.
- **Performance budget:**
  - Lighthouse mobile ≥95;
  - CLS <0.05;
  - homepage first-load JS ≤150 kB gzipped (initial-HTML scripts; lazy GSAP excluded — owner decision 2026-12-16).
- **Content:**
  - contacts, socials, org facts, marketing numbers and plan cards are hard-coded;
  - contacts and org facts live in `web/src/site.config.ts`;
  - no prices are invented.
- **GA4:**
  - no cookie banner;
  - loaded only when `NEXT_PUBLIC_GA_ID` is set;
  - all GA calls go through one module.
- **Robots:**
  - disallow `/admin` and `/api`;
  - explicitly allow GPTBot, OAI-SearchBot, PerplexityBot, Google-Extended and
    ClaudeBot.
- **Visual rule:** the homepage must match `site/index.html` at 390px and 1440px.
- **Notes to read first:** read `docs/2026-12-15-animation-notes.md` and
  `docs/2026-12-15-brand-color-design.md` before porting CSS or animations.

## Review Focus

1. **Encoded Thai path segments** (`/blog/seo-%E0%B8%84...`) go through the
   middleware. They should rewrite once to `/th/...`, with no loop and no 404.
   (Task 2)
2. **Paths that only look like a locale prefix,** such as `/enterprise` or
   `/en-us`, must be served as Thai pages. Only `/en` and `/en/...` are English.
   (Task 2)
3. **The `/th/...` redirect** keeps the query string and has no trailing slash:
   `/th/services?x=1` becomes `/services?x=1`. (Task 2)
4. **With JS disabled or reduced motion,** all three service cards, the first hero
   slide and the FAQ are readable. Nothing stays hidden behind an animation's
   start state. (Task 6)
5. **Crossing 900px after load** (rotate a tablet, or resize the window) must not
   leave GSAP pins or transforms on the desktop layout. The mobile pin must start
   when the viewport goes ≤900px. (Task 6)

---

## File Structure

```
.gitignore                                  repo root: node_modules, .next, .env*, web/media
web/
  package.json, tsconfig.json, next.config.ts, payload.config.ts   (template + edits)
  vitest.config.ts, playwright.config.ts
  .env.example                               DATABASE_URI, PAYLOAD_SECRET, NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_GA_ID
  docker-compose.dev.yml                     postgres only, for local dev
  docker-compose.yml, Dockerfile, Caddyfile  local production stack
  scripts/backup.sh, scripts/restore.sh, scripts/lighthouse.mjs
  src/
    middleware.ts                            calls routeRequest()
    site.config.ts                           contacts, socials, org facts, siteUrl
    i18n/config.ts                           locales, Locale, defaultLocale, isLocale
    i18n/routing.ts                          routeRequest(), localizePath()
    i18n/dictionaries.ts                     getDictionary()
    i18n/th.json, i18n/en.json               all homepage + chrome copy
    seo/metadata.ts                          buildMetadata()
    seo/jsonld.ts                            organizationJsonLd, websiteJsonLd, faqJsonLd, breadcrumbJsonLd
    seo/JsonLd.tsx                           <JsonLd data />
    lib/analytics.ts                         track()
    components/Analytics.tsx                 GA4 loader
    styles/global.css                        @import "tailwindcss"; @theme tokens; ported CSS in @layer components
    assets/img/*.webp                        copied from site/img (static imports)
    assets/js/gsap.min.js, ScrollTrigger.min.js  (copied from site/js)
    app/(frontend)/[locale]/layout.tsx       <html lang>, font, Header, Footer, ContactFab, Analytics
    app/(frontend)/[locale]/page.tsx         homepage
    app/(frontend)/sitemap.ts, robots.ts, llms.txt/route.ts
    components/layout/Header.tsx (+ NavScroll.tsx client), Footer.tsx, ContactFab.tsx (client part)
    components/home/Hero.tsx (+ HeroSlider.tsx client), Services.tsx (+ ServiceTabs.tsx, MobileServiceCards.tsx client),
      AeoBand.tsx (+ ChatToggle.tsx client), How.tsx, Work.tsx, Plans.tsx, Faq.tsx, FinalCta.tsx
  tests/unit/*.test.ts                       vitest
  tests/e2e/*.spec.ts                        playwright
```

---

### Task 1: Scaffold repo, Payload app, dev database, test runners

**Files:**
- Create: `.gitignore`, `web/` (from template), `web/docker-compose.dev.yml`,
  `web/.env.example`, `web/vitest.config.ts`, `web/playwright.config.ts`,
  `web/tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces:
  - `npm run dev` serves on :3000;
  - `npm test` runs vitest;
  - `npm run e2e` runs playwright against `PLAYWRIGHT_BASE_URL`
    (default `http://localhost:3000`).

- [ ] **Step 1:** `cd /home/liwei/Projects/koon10 && git init`. Add `.gitignore`
  with `node_modules`, `.next`, `.env`, `.env.local`, `web/media`, `*.dump`. Make
  an initial commit of the existing `site/` and `docs/`.
- [ ] **Step 2:** Run `npx create-payload-app@latest web --template blank --db postgres --no-agent`.
  Accept TypeScript.
  - Expected: `web/src/payload.config.ts` exists, and `web/src/app/(payload)` exists.
- [ ] **Step 3:** Write `web/docker-compose.dev.yml` with one service, `db`:
  - `postgres:16`, port `5432:5432`;
  - `POSTGRES_DB=koon10`, `POSTGRES_USER=koon10`, `POSTGRES_PASSWORD=koon10`;
  - a named volume.

  Set `.env.example` and `.env` to
  `DATABASE_URI=postgres://koon10:koon10@localhost:5432/koon10`, plus a random
  `PAYLOAD_SECRET` and `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.
- [ ] **Step 4:** Install vitest and @playwright/test. Do not run
  `playwright install`. In `playwright.config.ts`:
  - set `use.launchOptions.executablePath: '/usr/bin/google-chrome'`;
  - define projects `mobile` (390×844, isMobile, hasTouch) and `desktop`
    (1440×900);
  - set `trace: 'off'`.

  Add the `test` and `e2e` scripts.
- [ ] **Step 5:** Write `tests/e2e/smoke.spec.ts` with these tests:
  - `admin responds`: `GET /admin` returns status < 400;
  - `home responds`: `GET /` returns status 200.
- [ ] **Step 6:** Run `docker compose -f docker-compose.dev.yml up -d`, then
  `npm run dev` in the background, then `npm run e2e -- smoke --trace off`.
  - Expected: `admin responds` passes.
  - `home responds` may pass with the template page. It is replaced in Task 2.
- [ ] **Step 7:** Commit: `chore: scaffold Next.js + Payload + Postgres app with test runners`.

### Task 2: Locale routing

**Files:**
- Create: `web/src/i18n/config.ts`, `web/src/i18n/routing.ts`,
  `web/src/middleware.ts`, `web/src/i18n/dictionaries.ts`, `web/src/i18n/th.json`,
  `web/src/i18n/en.json` (start with `{ "meta": {...} }` only),
  `web/src/app/(frontend)/[locale]/layout.tsx`,
  `web/src/app/(frontend)/[locale]/page.tsx` (placeholder `<h1>` from the
  dictionary)
- Delete: the template's frontend page and layout outside `[locale]`
- Test: `web/tests/unit/routing.test.ts`, `web/tests/e2e/locale.spec.ts`

**Interfaces:**
- Produces:
  - `config.ts`:
    - `export const locales = ['th', 'en'] as const`
    - `export type Locale = typeof locales[number]`
    - `export const defaultLocale: Locale = 'th'`
    - `export function isLocale(x: string): x is Locale`
  - `routing.ts`:
    - `export function routeRequest(pathname: string, search: string): { action: 'next' } | { action: 'rewrite'; to: string } | { action: 'redirect'; to: string; status: 301 }`
    - `export function localizePath(path: string, locale: Locale): string`.
      For example, `('/services/seo','en')` returns `'/en/services/seo'`,
      `('/','en')` returns `'/en'`, and `('/x','th')` returns `'/x'`.
  - `dictionaries.ts`: `export async function getDictionary(locale: Locale): Promise<Dictionary>`,
    where `type Dictionary = typeof import('./th.json')`. `en.json` must have the
    same shape; this is enforced in Task 7.
  - The `[locale]` layout: `generateStaticParams()` returns both locales, and it
    renders `<html lang={locale}>`.

- [ ] **Step 1: Write the failing unit tests** in `tests/unit/routing.test.ts`:
  ```ts
  expect(routeRequest('/', '')).toEqual({ action: 'rewrite', to: '/th' })
  expect(routeRequest('/services/seo', '?a=1')).toEqual({ action: 'rewrite', to: '/th/services/seo?a=1' })
  expect(routeRequest('/en', '')).toEqual({ action: 'next' })
  expect(routeRequest('/en/services/seo', '')).toEqual({ action: 'next' })
  expect(routeRequest('/enterprise', '')).toEqual({ action: 'rewrite', to: '/th/enterprise' })   // Review Focus 2
  expect(routeRequest('/en-us', '')).toEqual({ action: 'rewrite', to: '/th/en-us' })
  expect(routeRequest('/th', '')).toEqual({ action: 'redirect', to: '/', status: 301 })
  expect(routeRequest('/th/services', '?x=1')).toEqual({ action: 'redirect', to: '/services?x=1', status: 301 }) // Review Focus 3
  expect(routeRequest('/blog/seo-%E0%B8%84', '')).toEqual({ action: 'rewrite', to: '/th/blog/seo-%E0%B8%84' }) // Review Focus 1
  for (const p of ['/admin', '/admin/x', '/api/x', '/_next/static/a.js', '/media/a.webp', '/favicon.ico', '/robots.txt', '/sitemap.xml', '/llms.txt'])
    expect(routeRequest(p, '')).toEqual({ action: 'next' })
  expect(localizePath('/', 'en')).toBe('/en'); expect(localizePath('/x', 'th')).toBe('/x')
  ```
- [ ] **Step 2:** Run `npm test -- routing`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `routeRequest` and `localizePath`.**
  - Paths with a file extension count as passthrough. A segment match is exact on
    `/en` followed by end-of-string or `/`.
  - `middleware.ts` maps the result to `NextResponse.next()` / `.rewrite(new URL(to, req.url))`
    / `.redirect(new URL(to, req.url), 301)`.
  - `config.matcher` excludes `_next`, `admin` and `api`.
- [ ] **Step 4:** Run `npm test -- routing`. Expected: PASS.
- [ ] **Step 5: Write `tests/e2e/locale.spec.ts`** with these tests:
  - `/` has `html[lang=th]`;
  - `/en` has `html[lang=en]`;
  - `/th` responds 301 with location `/`;
  - `/enterprise` responds 404 with `html[lang=th]`.
- [ ] **Step 6:** Run `npm run e2e -- locale`. Expected: PASS.
- [ ] **Step 7:** Commit: `feat: th/en locale routing with unprefixed Thai`.

### Task 3: Site config and SEO base

**Files:**
- Create: `web/src/site.config.ts`, `web/src/seo/metadata.ts`,
  `web/src/seo/jsonld.ts`, `web/src/seo/JsonLd.tsx`,
  `web/src/app/(frontend)/sitemap.ts`, `web/src/app/(frontend)/robots.ts`,
  `web/src/app/(frontend)/llms.txt/route.ts`
- Modify: `[locale]/layout.tsx`, which renders `organizationJsonLd` on every page
- Test: `web/tests/unit/seo.test.ts`, `web/tests/e2e/seo.spec.ts`

**Interfaces:**
- Produces:
  - `siteConfig`, of type:
    ```ts
    {
      name: 'Koon10'
      url: string                // NEXT_PUBLIC_SITE_URL
      contacts: { lineId: string; lineUrl: string; phone: string; email: string }
      socials: { label: string; url: string }[]
      org: { legalName: string; foundingYear?: number; areaServed: string[]; logo: string }
      placeholders: string[]     // which contact keys are still placeholders
    }
    ```
  - Seed it with the current homepage values:
    - `@koon10`;
    - `+66000000000`;
    - `hello@koon10.com`;
    - `placeholders: ['lineId','phone','email','socials']`.
  - `buildMetadata({ locale, path, title, description, image? }): Metadata`,
    where `path` is locale-free (for example `'/services/seo'`).
  - JSON-LD builders:
    - `organizationJsonLd(locale)`: type `['Organization','ProfessionalService']`,
      using `siteConfig.contacts` and `org`;
    - `websiteJsonLd(locale)`;
    - `faqJsonLd(items: { q: string; a: string }[])`;
    - `breadcrumbJsonLd(locale, crumbs: { name: string; path: string }[])`.
  - `<JsonLd data={object} />` renders `<script type="application/ld+json">`,
    escaping `<` as `<`.
  - `sitemapEntries(paths: string[]): MetadataRoute.Sitemap`. It is exported from
    `sitemap.ts` for reuse by Plan 2.

- [ ] **Step 1: Write the failing tests** in `tests/unit/seo.test.ts`:
  ```ts
  const m = buildMetadata({ locale: 'en', path: '/services/seo', title: 'T', description: 'D' })
  expect(m.alternates?.canonical).toBe(`${siteConfig.url}/en/services/seo`)
  expect(m.alternates?.languages).toEqual({ th: `${siteConfig.url}/services/seo`, en: `${siteConfig.url}/en/services/seo`, 'x-default': `${siteConfig.url}/services/seo` })
  expect(buildMetadata({ locale: 'th', path: '/', title: 'T', description: 'D' }).alternates?.canonical).toBe(`${siteConfig.url}/`)
  expect(faqJsonLd([{ q: 'Q', a: 'A' }])).toMatchObject({ '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: 'Q', acceptedAnswer: { '@type': 'Answer', text: 'A' } }] })
  expect(renderToStaticMarkup(<JsonLd data={{ x: '</script>' }} />)).not.toContain('</script></script>')
  expect(sitemapEntries(['/'])[0].alternates?.languages).toEqual({ th: `${siteConfig.url}/`, en: `${siteConfig.url}/en` })
  ```
- [ ] **Step 2:** Run `npm test -- seo`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `buildMetadata` also sets `openGraph` (`locale` `th_TH` / `en_US`,
    `images` 1200×630 defaulting to `/og-default.webp`) and `twitter.card`
    `'summary_large_image'`.
  - **robots:**
    - `rules`: `{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }`, plus one
      `allow: '/'` rule each for GPTBot, OAI-SearchBot, PerplexityBot,
      Google-Extended and ClaudeBot;
    - `sitemap`: `${url}/sitemap.xml`.
  - **sitemap** in Plan 1 lists `['/']`.
  - **`llms.txt`:** a plain-text markdown summary built from `th.json` (service
    names and one-liners) plus links to `/` and `/en`.
- [ ] **Step 4:** Run `npm test -- seo`. Expected: PASS.
- [ ] **Step 5: Write `tests/e2e/seo.spec.ts`:**
  - `/` and `/en` each have exactly one `link[rel=canonical]`.
  - Each has 3 `link[rel=alternate][hreflang]` (th, en, x-default).
  - Each has a JSON-LD script with `ProfessionalService`.
  - `/robots.txt` contains `Disallow: /admin` and `User-agent: GPTBot`.
  - `/sitemap.xml` contains `hreflang="en"`.
- [ ] **Step 6:** Run `npm run e2e -- seo`. Expected: PASS.
- [ ] **Step 7:** Commit: `feat: site config, metadata/hreflang, JSON-LD, sitemap, robots, llms.txt`.

### Task 4: Global styles, font and page chrome (header, footer, floating contact)

**Files:**
- Create:
  - `web/postcss.config.mjs` with `@tailwindcss/postcss`;
  - `web/src/styles/global.css`: `@import "tailwindcss";`, an `@theme` block with
    the brand colours from `:root` of `site/index.html` (`--color-navy`,
    `--color-green`, …) and `--font-sans: var(--font)`, then all CSS from
    `site/index.html` `<style>` verbatim inside `@layer components`, minus Google
    Fonts. Preflight differences that break parity are fixed in that layer, never
    by editing the original rules;
  - `components/layout/Header.tsx`, `NavScroll.tsx`, `Footer.tsx`,
    `ContactFab.tsx`;
  - `src/assets/img/*.webp` (copied from `site/img/`).
- Modify: `[locale]/layout.tsx`. It loads Noto Sans Thai with `next/font/google`
  (weights as used in `site/index.html`, `subsets: ['thai','latin']`,
  `display: 'swap'`, `variable: '--font'`) and maps it onto the CSS `font-family`
  the stylesheet uses.
- Test: `web/tests/e2e/chrome.spec.ts`

**Interfaces:**
- Consumes:
  - `getDictionary(locale)`;
  - `siteConfig.contacts` (the fab links and footer use these; there are no
    literals in components);
  - `localizePath`.
- Produces:
  - dictionary keys `nav.*`, `footer.*`, `fab.*` in `th.json`, with the exact Thai
    strings from `site/index.html`;
  - `en.json` gets the same keys (Task 7 fills in the English);
  - the language switcher in Header links to `localizePath(currentPath, otherLocale)`.

- [ ] **Step 1: Write `tests/e2e/chrome.spec.ts`:**
  - **mobile `nav hides on scroll down, shows on scroll up`:**
    - wheel 600 → `header` bottom ≤0;
    - wheel −200 → `header` bottom >0.
  - **mobile `nav stays while menu open`:** check `#menu`, then wheel 600 →
    `header` bottom >0.
  - **desktop `nav never hides`.**
  - **`fab opens and closes on outside tap`:** click `.fab summary` → `details[open]`;
    click at (50, 300) → not open.
  - **`fab links use site config`:** the LINE href equals `siteConfig.contacts.lineUrl`,
    `tel:` equals the phone, `mailto:` equals the email.
  - **`no Google Fonts requests`:** no request URL contains `fonts.googleapis.com`
    or `fonts.gstatic.com`.
  - **`tailwind tokens compiled`:** an element with class `bg-navy` gets the navy
    `background-color` (proves the `@theme` tokens reach utilities).
- [ ] **Step 2:** Run `npm run e2e -- chrome`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Port the markup of `<header>`, `<footer>` and `.fab` 1:1 into JSX, replacing
    the strings with dictionary values.
  - `NavScroll` is the existing scroll script as a `useEffect`: 6px dead zone,
    hide after 120px, never while `#menu` is checked.
  - `ContactFab` keeps the `<details>` markup. A client wrapper adds the
    outside-click and Esc handlers.
  - Keep the CSS fixes from the notes: `.fab` sets `border:0` and its summary has
    `padding:0` and `::after{content:none}`, because the global FAQ `details` and
    `summary` styles leak into it.
- [ ] **Step 4:** Run `npm run e2e -- chrome`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: global styles, self-hosted Noto Sans Thai, header/footer/contact button`.

### Task 5: Homepage sections (static markup, Thai)

**Files:**
- Create: `components/home/{Hero,Services,AeoBand,How,Work,Plans,Faq,FinalCta}.tsx`
- Modify: `[locale]/page.tsx`. It composes the sections, exports
  `generateMetadata` through `buildMetadata` (title and description from
  `site/index.html` `<title>`/meta), and renders `websiteJsonLd` +
  `faqJsonLd(dict.faq.items)`.
- Test: `web/tests/e2e/home-visual.spec.ts`, `web/tests/e2e/home-seo.spec.ts`

**Interfaces:**
- Consumes: `getDictionary`, `JsonLd`, `faqJsonLd`, `websiteJsonLd`.
- Produces: dictionary keys `hero`, `services`, `aeo`, `how`, `work`, `plans`,
  `faq.items: {q,a}[]`, `final`.
  - All the Thai copy from `site/index.html` is moved verbatim.
  - The marketing numbers stay exactly as they are (spec: hard-coded, no new
    figures).
- **Forms:** the hero and final forms render with the same markup, but submit does
  nothing in Plan 1 (`onSubmit` preventDefault). Plan 2 wires them.

- [ ] **Step 1: Write `tests/e2e/home-visual.spec.ts`.**
  - Serve `site/` statically: a Playwright `webServer` entry running
    `python3 -m http.server 5510 --directory ../site`.
  - For each of `mobile` and `desktop`:
    - load `http://localhost:5510/` and the app `/` with
      `reducedMotion: 'reduce'` and `animations: 'disabled'`;
    - wait for `document.fonts.ready`;
    - take full-page screenshots;
    - compare with `pixelmatch`. Expected: diff ratio <0.03 for each section
      (screenshot by `#services`, `#how`, `#work`, `#plans`, `#faq`, `.hero`,
      `.final`, `footer` locators).
- [ ] **Step 2: Write `tests/e2e/home-seo.spec.ts`:**
  - exactly one `h1`;
  - the hero image is the only `img[fetchpriority=high]`;
  - every `img` has `width` and `height` attributes;
  - every image response has `content-type` `image/webp`;
  - JSON-LD includes `FAQPage` with as many questions as there are
    `#faq details`.
- [ ] **Step 3:** Run both specs. Expected: FAIL.
- [ ] **Step 4: Implement the sections.**
  - **Markup:** port each section's markup 1:1, keeping class names, so
    `global.css` applies unchanged.
  - **Images:** `next/image` with static imports from `src/assets/img`. Only the
    hero image is `priority`; `sizes` matches the CSS widths.
  - **Config:** `next.config.ts` sets `images.formats: ['image/webp']`.
- [ ] **Step 5:** Run both specs. Expected: PASS.
  - If the visual diff fails, fix the markup or CSS until it passes. Do not raise
    the threshold.
- [ ] **Step 6:** Commit: `feat: port homepage sections to Next.js (Thai)`.

### Task 6: Homepage interactions

**Files:**
- Create: `components/home/HeroSlider.tsx`, `ServiceTabs.tsx`,
  `MobileServiceCards.tsx`, `ChatToggle.tsx`; `src/assets/js/` (vendored GSAP)
- Modify: `Hero.tsx`, `Services.tsx`, `AeoBand.tsx`, `Work.tsx` to mount them
- Test: `web/tests/e2e/home-interactions.spec.ts`

**Interfaces:**
- Consumes: the markup and class names from Task 5.
- **Behaviour reference:** the `<script>` blocks in `site/index.html` (hero slider,
  service tabs with auto-advance, GSAP cards, chat with/without toggle). Port the
  behaviour, not new behaviour.
- `MobileServiceCards`:
  - uses `matchMedia('(max-width: 900px)')` and `IntersectionObserver`
    (rootMargin `'600px'`) on `#services`;
  - then `await import('@/assets/js/gsap.min.js')` + ScrollTrigger;
  - same timeline as the current page: `yPercent` 110 → 0, pin `.svc-stick`,
    start `'top 84px'`, end `+= innerHeight*1.15*(n-1)`, scrub;
  - on media change to >900px, call `ctx.revert()` (`gsap.context`) and remove
    `svc-gsap`;
  - skipped entirely under `prefers-reduced-motion`.

- [ ] **Step 1: Write `tests/e2e/home-interactions.spec.ts`.**
  - **mobile `cards stack on scroll`:** port the sequence of the existing
    `gs.js` check. Scroll to pin start, then +0.5 and +1.0 track lengths; the
    `.svc-item` tops should be `84,84,~581` and then all `≈83`.
  - **desktop `tabs follow scroll`:** scroll through `#services`; the active tab
    goes 0 → 1 → 2. This is the existing `pinm.js` desktop sequence.
  - **desktop `gsap never loaded`:** no request URL matches `/gsap|ScrollTrigger/`.
  - **`resize across breakpoint`** (Review Focus 5):
    - load at 390;
    - scroll into `#services`;
    - `setViewportSize(1440, 900)`;
    - `.svc-item` computed `transform` is `none` and no `.pin-spacer` exists;
    - then resize back to 390 → `.svc-gsap` present again.
  - **`no JS / reduced motion readable`** (Review Focus 4): a context with
    `javaScriptEnabled: false` and a second with `reducedMotion: 'reduce'`. In
    each, all 3 `.svc-item` titles, the first hero slide and every `#faq summary`
    are visible and unobscured (`elementFromPoint` at their centre returns
    them).
  - **`hero slider advances`:** the dot `aria-current` moves on click.
  - **`chat toggle`:** clicking switches `[data-mode]`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement the four client components as described above.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: homepage interactions; GSAP cards lazy-loaded on mobile only`.

### Task 7: English homepage

**Files:**
- Modify: `web/src/i18n/en.json` (full translation), `[locale]/layout.tsx`
  (language switcher label)
- Test: `web/tests/unit/dictionaries.test.ts`, extend `tests/e2e/seo.spec.ts`

**Interfaces:**
- Consumes: the `Dictionary` type from Task 2.
- **Copy rules for the English draft:**
  - natural agency English, not literal;
  - keep the brand terms (SEO, AEO, Core Web Vitals);
  - "ขอ Audit ฟรี" becomes "Get a free audit";
  - numbers identical to Thai.
- The owner reviews the copy at the end of the plan.

- [ ] **Step 1: Write the failing test.**
  `dictionaries.test.ts`: the recursive key set of `en.json` equals that of
  `th.json`, and no `en.json` string value contains Thai characters
  (`/[฀-๿]/`).
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Write the `en.json` translation.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Extend `seo.spec.ts`:**
  - the `/en` `<title>` differs from the `/` title;
  - the `/en` body text contains no Thai characters outside the language switcher.
- [ ] **Step 6:** Run `npm run e2e -- seo`. Expected: PASS.
- [ ] **Step 7:** Commit: `feat: English homepage (draft copy for owner review)`.

### Task 8: GA4

**Files:**
- Create: `web/src/lib/analytics.ts`, `web/src/components/Analytics.tsx`
- Modify:
  - `[locale]/layout.tsx`: renders `<Analytics />`;
  - `ContactFab.tsx`: calls `track('contact_click', { channel })`;
  - `Hero.tsx` and `FinalCta.tsx`: call `track('audit_url_submit', { locale })` on
    step-1 submit.
- Test: `web/tests/e2e/analytics.spec.ts`

**Interfaces:**
- Produces:
  - `export function track(event: 'generate_lead' | 'audit_url_submit' | 'contact_click', params?: Record<string, string>): void`.
    It is a no-op when `window.gtag` is absent. Plan 2 uses it for
    `generate_lead`.
  - `<Analytics />` renders `@next/third-parties/google` `<GoogleAnalytics gaId />`
    only when `process.env.NEXT_PUBLIC_GA_ID` is set.

- [ ] **Step 1: Write the tests.**
  - **Server without `NEXT_PUBLIC_GA_ID`:** no request to `googletagmanager.com`.
  - **Server with `NEXT_PUBLIC_GA_ID=G-TEST`:** route `**/gtag/js**` to an empty
    script and stub `window.gtag` to push into `window.__events`. Then:
    - clicking the LINE fab link records `['event','contact_click',{channel:'line'}]`;
    - submitting the hero URL records `audit_url_submit`.

  Use a second Playwright `webServer` on :3001 with the env set.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: GA4 via single analytics module`.

### Task 9: Local production stack (Docker, Caddy, backups)

**Files:**
- Create: `web/Dockerfile`, `web/docker-compose.yml`, `web/Caddyfile`,
  `web/scripts/backup.sh`, `web/scripts/restore.sh`
- Modify: `next.config.ts` (`output: 'standalone'`)

**Interfaces:**
- **Compose services:**
  - **`app`:** built from the Dockerfile. Env from `.env`. Volumes `media:/app/media`
    and `nextcache:/app/.next/cache`. Runs `payload migrate` then
    `node server.js`.
  - **`db`:** `postgres:16`, volume `pgdata`, no published port.
  - **`caddy`:** ports 80 and 443.
- **Caddyfile:**
  - `{$SITE_HOST:localhost}` reverse-proxies to `app:3000` with `encode zstd gzip`;
  - `Cache-Control: public, max-age=31536000, immutable` on `/_next/static/*`;
  - `X-Robots-Tag: noindex` when `{$NOINDEX}` is `1` (default 1).
- **`backup.sh [dir]`:**
  - `pg_dump -Fc` through `docker compose exec db` to
    `koon10-YYYYMMDD-HHMM.dump`, plus a tar of the media volume;
  - deletes files older than 7 days.
- **`restore.sh <dump> [media.tar]`:** restores both.

- [ ] **Step 1:** Write the files, then run `docker compose up -d --build`.
  Expected: `curl -kI https://localhost/` gives `HTTP/2 200` and
  `x-robots-tag: noindex`.
- [ ] **Step 2:** Run
  `PLAYWRIGHT_BASE_URL=https://localhost npm run e2e -- locale seo home-seo chrome`
  with `ignoreHTTPSErrors`. Expected: PASS.
- [ ] **Step 3: Check backup and restore.**
  - Run `scripts/backup.sh /tmp/k10bk`.
  - Create a Payload user through `/admin`.
  - Run `docker compose down -v && docker compose up -d`.
  - Run `scripts/restore.sh` with the dump.
  - Expected: the user can log in again.
- [ ] **Step 4:** Commit: `chore: local production stack (standalone Next, Postgres, Caddy) and backup scripts`.

### Task 10: Performance gate

**Files:**
- Create: `web/scripts/lighthouse.mjs`

**Interfaces:**
- **What the script does:**
  - runs Lighthouse (the `lighthouse` npm package with
    `chromePath: '/usr/bin/google-chrome'`, `--headless --no-sandbox`) in mobile
    form factor against `/` and `/en` on the production stack from Task 9;
  - prints the performance score, CLS, LCP and total first-load JS;
  - exits 1 if score <95, CLS ≥0.05, or homepage first-load JS >150 kB gzipped (scripts referenced by the initial HTML). Read the
    JS figure from the `next build` output, or sum the gzipped `script`
    transfer sizes in the Lighthouse network requests.
- Add `npm run perf`.

- [ ] **Step 1:** Write the script. Run `npm run perf`.
  - Expected: it prints the metrics for both URLs and exits 0.
  - If it exits 1, fix the cause (image sizes/priority, font weights, client
    bundle) and re-run. Do not change the thresholds.
- [ ] **Step 2:** Commit: `chore: Lighthouse performance gate`.
- [ ] **Step 3: ★ Owner review of the end state.** Start the local stack and send
  the owner:
  - screenshots at 390 and 1440 of `/` and `/en`;
  - the Lighthouse numbers;
  - the English copy for review.
