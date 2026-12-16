# Koon10 Plan 2: CMS, leads, dashboard and blog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Plan 1 site into a working business tool:
- Payload collections for users, media, posts, case studies and leads;
- the two-step homepage audit form and a reusable full lead form that store leads;
- an admin dashboard of lead charts;
- bilingual blog and case-study pages with full SEO and AEO, seeded with the two launch articles;
- the 9 minor findings deferred from Plan 1's final review.

**Architecture:**
- Payload 3 runs in the same Next.js app.
- **Leads** come in through one Server Action. It validates with zod, applies the spam rules, and writes through the Payload Local API with `overrideAccess`. The public REST and GraphQL APIs can never create or read leads.
- **CMS-backed pages** (blog, case studies, sitemap) read through `unstable_cache` functions tagged `posts` or `case-studies`. Collection hooks call `revalidateTag`, so a page view never queries the database once its data is cached. These routes are not prerendered at image build time, because the Docker build has no database (see the ruling below).
- **The dashboard** is a Payload `beforeDashboard` server component. Its charts are hand-written SVG, so no chart library is added.

**Tech Stack:** what Plan 1 used, plus `zod` (already a transitive dependency; add it explicitly) and `@payloadcms/richtext-lexical/react` (already installed).

**Spec:** `docs/superpowers/specs/2026-12-16-koon10-nextjs-site-design.md`. Read §8 (rendering), §9 (content model), §10 (SEO/AEO), §11 (analytics), §12 (lead capture), §13 (dashboard) and §17 (acceptance).

**This is plan 2 of 3:**
- Plan 1 (merged): foundation, homepage, Docker.
- Plan 3: the designed pages (services, pricing, about, contact, work index, privacy) and the final blog/case-study styling. It is written after the owner approves the prototypes (★ in the spec). Plan 3 mounts `LeadForm` from Task 3 on the service pages and `/contact`.

**Ruling already made here: static-at-build becomes cached-on-demand for CMS routes.**
- **What the spec says:** §8 says every public page is "pre-rendered at build time".
- **Why that can't hold for CMS routes:** the production image is built without database access (Plan 1, Task 9), so CMS-backed routes cannot be prerendered in `docker build`.
- **What this plan does instead:**
  - these routes render on request from cached data;
  - the data comes from `unstable_cache` and is persisted on the `nextcache` volume;
  - it is invalidated by tags from the Payload hooks.
- **Why this keeps the spec's intent:** a change shows up within seconds, and there is no database query on a page view once the data is cached.
- **Cost if wrong:** a few milliseconds of server render per view. These pages are still checked by the Lighthouse gate (Task 7).

## Global Constraints

- **Branch:** work on `feat/plan-2-cms-leads` from `master`. The app is in `web/`.
- **Dev DB:** `docker compose -f docker-compose.dev.yml up -d` (host port 5433).
- **Test DB:** integration tests use a separate database, `koon10_test`, on the same server. Task 1 creates it. Never run tests that wipe data against `koon10`.
- **Schema changes:**
  - After every collection or field change, run `npx payload migrate:create <name>` and `npx payload generate:types`, then commit both.
  - Production builds apply migrations only through `prodMigrations` (Plan 1 ruling).
- **Localisation:** Payload `localization: { locales: ['th','en'], defaultLocale: 'th', fallback: false }`. A post with no English title is not published in English: it is never listed, never in the English sitemap, and gives a 404 at its English URL.
- **Interface strings:**
  - all new interface strings go in `src/i18n/th.json` and `en.json` with identical key sets;
  - `tests/unit/dictionaries.test.ts` enforces this, and requires that the English file has no Thai script (฿ allowed);
  - Thai is written natively, English is a real translation.
- **Styling:**
  - new markup uses Tailwind utilities and the `@theme` tokens (`navy`, `green`, `ink`, `muted`, `line`, `soft`, `green-soft`);
  - no Preflight;
  - the homepage must keep passing `tests/e2e/home-visual.spec.ts`.
- **JavaScript:**
  - Server Components by default;
  - client components only for the form and its step-2 sheet;
  - the homepage first-load JS budget stays at ≤150 kB gz (`npm run perf`).
- **Leads data:**
  - Leads `read`, `update` and `delete` require role `admin`;
  - `create` is `() => false`, and writes happen only through the Local API with `overrideAccess: true`;
  - the raw IP address is never stored: store `ipHash = sha256(PAYLOAD_SECRET + ip)`.
- **Analytics:** only through `track()` from `src/lib/analytics.ts`. Add the event `generate_lead` with params `{ service, locale }`, fired once per successful step-2 or full-form submit.
- **Copy:** no invented prices, figures or testimonials (spec §5). The seed articles are drafts for the owner's review.
- **Commits:** end every commit message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Public API attempts on leads:** an anonymous `POST /api/leads`, `GET /api/leads` and the GraphQL `createLead` mutation are all refused. A logged-in **editor** gets nothing from `/api/leads` and sees no lead widgets on the dashboard. (Tasks 2 and 4)
2. **Spoofed `X-Forwarded-For`:** a client sending its own `X-Forwarded-For: 1.2.3.4` must not get a fresh rate-limit bucket. The key is the **last** address in the header, which is the one Caddy appends. (Task 2)
3. **Percent-encoded Thai slugs:**
   - `/blog/seo-%E0%B8%84%E0%B8%B7%E0%B8%AD%E0%B8%AD%E0%B8%B0%E0%B9%84%E0%B8%A3` renders the post;
   - the canonical URL, hreflang and sitemap all use the same percent-encoded form;
   - there is no redirect loop with the `/th` rewrite.
   (Task 6)
4. **A post published only in Thai:**
   - `/en/blog/<any slug>` gives a 404;
   - it is absent from `/en/blog` and from the English sitemap entries;
   - the language switch on the Thai post leads to `/en/blog`, not to a 404.
   (Task 6)
5. **Double submit:** a double-clicked or replayed step-2 submit creates one lead and fires `generate_lead` once. The button is disabled while the action is pending. (Task 3)

---

## File Structure

```
web/src/
  payload.config.ts                 + localization, Posts, CaseStudies, Leads, admin.components.beforeDashboard
  access.ts                         isAdmin, isAdminOrEditor, isLoggedIn  (Access functions)
  collections/
    Users.ts                        + role: 'admin' | 'editor' (saveToJWT); first user becomes admin
    Media.ts                        + image-only, imageSizes 480/960/1440/1920 webp, alt localised
    Posts.ts                        localised, drafts, faq[], seo group, revalidate hooks
    CaseStudies.ts                  localised, isPlaceholder, revalidate hooks
    Leads.ts                        admin-only, ipHash, status workflow
  lib/
    cms.ts                          cached content queries (tags 'posts' / 'case-studies')
    leads.ts                        leadSchema (zod), clientIp(), checkRateLimit(), createLead()
    lexical.ts                      blocksToLexical() for the seed script
  app/(frontend)/
    actions/submitLead.ts           'use server' — submitLead(prev, formData)
    [locale]/blog/page.tsx, blog/[slug]/page.tsx
    [locale]/work/[slug]/page.tsx
  components/
    leads/LeadForm.tsx              client: full form (variant 'full' | 'audit')
    leads/UtmCapture.tsx            client: first-visit UTM → sessionStorage
    home/AuditForm.tsx              step 1 → opens step 2 (LeadForm variant 'audit')
    content/PostBody.tsx            RichText wrapper with our classes
  admin/
    LeadsDashboard.tsx              server component, admin only
    leadStats.ts                    pure aggregation functions
    charts.tsx                      LineChart, BarList (SVG, server)
  seo/metadata.ts, seo/jsonld.ts    + per-locale alternates, articleJsonLd, serviceless additions
web/scripts/seed-posts.mjs, scripts/seed-posts.json
web/tests/int/**                    Payload Local API tests against koon10_test
```

---

### Task 1: Payload foundations (localisation, roles, media, test DB)

**Files:**
- Create:
  - `src/access.ts`
  - `tests/int/setup.ts`
  - `tests/int/foundations.int.test.ts`
- Modify:
  - `src/payload.config.ts`
  - `src/collections/Users.ts`
  - `src/collections/Media.ts`
  - `vitest.config.mts`
  - `package.json` (`"test:int"`)
  - `.env.example` (`DATABASE_URL_TEST`)

**Interfaces:**
- Produces:
  - `isAdmin: Access`, which is true when `req.user?.role === 'admin'`;
  - `isAdminOrEditor: Access`;
  - `isLoggedIn: Access`;
  - `getTestPayload(): Promise<Payload>` in `tests/int/setup.ts`, which uses `DATABASE_URL_TEST`;
  - `resetCollections(payload, slugs: string[])`.
- **Users field `role`:**
  - select `admin | editor`, `required`, `saveToJWT: true`, default `editor`;
  - a `beforeChange` hook on create sets `admin` when `payload.count({collection:'users'})` is 0;
  - only admins may change roles or create users. An editor may read and update only themselves (not their role).
- **Media:**
  - `upload.mimeTypes: ['image/*']`;
  - `imageSizes` at widths 480, 960, 1440 and 1920 (height auto), each `formatOptions: { format: 'webp', options: { quality: 80 } }`;
  - `upload.formatOptions` is the same, so the original is stored as WebP;
  - `alt` is required and `localized: true`;
  - read is public, and writes need `isAdminOrEditor`.

- [ ] **Step 1: Create the test database and the int-test project.**
  - Run `docker compose -f docker-compose.dev.yml exec -T db createdb -U koon10 koon10_test`.
  - `vitest.config.mts` gets two projects:
    - `unit` (`tests/unit/**`);
    - `int` (`tests/int/**/*.int.test.ts`, `setupFiles: ['dotenv/config']`, `fileParallelism: false`, `testTimeout: 60_000`).
  - `npm test` runs unit only; `npm run test:int` runs int.
  - `getTestPayload()` sets `process.env.DATABASE_URL = process.env.DATABASE_URL_TEST` before importing the config. In dev mode, Payload pushes the schema.
- [ ] **Step 2: Write the failing tests** in `foundations.int.test.ts`:

```ts
it('first user becomes admin, later users default to editor', async () => {
  await resetCollections(payload, ['users'])
  const a = await payload.create({ collection: 'users', data: { email: 'a@k10.test', password: 'pw-123456' } })
  const b = await payload.create({ collection: 'users', data: { email: 'b@k10.test', password: 'pw-123456' } })
  expect([a.role, b.role]).toEqual(['admin', 'editor'])
})
it('an editor cannot promote itself', async () => {
  const ed = (await payload.find({ collection: 'users', where: { email: { equals: 'b@k10.test' } } })).docs[0]
  await expect(payload.update({ collection: 'users', id: ed.id, data: { role: 'admin' }, overrideAccess: false, user: ed })).rejects.toThrow()
})
it('media alt is localised and required', async () => {
  const field = payload.collections.media.config.fields.find((f) => 'name' in f && f.name === 'alt')!
  expect(field).toMatchObject({ required: true, localized: true })
})
it('media stores webp renditions 480/960/1440/1920', async () => {
  const doc = await payload.create({ collection: 'media', data: { alt: 'test' }, filePath: 'public/og-default.webp' })
  expect(doc.mimeType).toBe('image/webp')
  expect(Object.values(doc.sizes!).map((s) => s!.width).filter(Boolean).sort((x, y) => x! - y!)).toEqual([480, 960])  // source is 1200 px wide: no upscaling
})
```

- [ ] **Step 3:** Run `npm run test:int`. Expected: FAIL (there is no role field and no sizes yet).
- [ ] **Step 4:** Implement the config.
  - Add `localization` (see Global Constraints) to `payload.config.ts`.
  - Set `upload.withoutEnlargement: true` on Media.
  - **Migration for existing users:** give `role` a migration-only default of `'admin'` for existing rows (the only existing user is the owner's local test admin). Write it as a `UPDATE users SET role='admin' WHERE role IS NULL` statement in the generated migration's `up`.
- [ ] **Step 5:** Run `npm run test:int`, then `npm test`. Expected: PASS.
- [ ] **Step 6:** Run `npx payload migrate:create foundations` and `npx payload generate:types`.
- [ ] **Step 7:** Commit: `feat: payload localisation, roles, webp media renditions; int-test DB`.

### Task 2: Leads collection and the lead pipeline

**Files:**
- Create:
  - `src/collections/Leads.ts`
  - `src/lib/leads.ts`
  - `src/app/(frontend)/actions/submitLead.ts`
  - `tests/int/leads.int.test.ts`
  - `tests/unit/leads.test.ts`
  - `tests/e2e/leads-api.spec.ts`
- Modify:
  - `payload.config.ts`
  - `.env.example` (`LEAD_RATE_LIMIT=1000` for dev, commented "prod default 5")
  - `.env.prod.example`

**Interfaces:**
- **Leads fields** (spec §9; not localised):
  - contact: `name`*, `company`, `website`, `email`, `phone`, `lineId`;
  - context: `service`* (select `web-design|seo|aeo|bundle|unsure`), `message`, `locale` (`th|en`), `sourcePath`, `utmSource`, `utmMedium`, `utmCampaign`, `consent` (checkbox, must be true), `consentAt` (date);
  - spam: `ipHash` (text, `admin.hidden`);
  - workflow: `status` (`new|contacted|won|lost`, default `new`), `notes` (textarea);
  - admin list columns: `name`, `service`, `status`, `createdAt`;
  - `useAsTitle: 'name'`;
  - access: `read`, `update` and `delete` use `isAdmin`; `create: () => false`.
- **Produces** (`src/lib/leads.ts`):
  - `leadSchema`: a zod object.
    - `name`: trimmed, 1–100 characters.
    - `email`: optional email.
    - `phone`: optional, `/^[+0-9 ()-]{6,20}$/`.
    - Refinement: at least one of `email` or `phone`.
    - `lineId`: optional, ≤50 characters.
    - `company`: optional, ≤100 characters.
    - `website`: optional. Prefix `https://` when no scheme is given, then it must parse as a URL.
    - `service`: one of the five values.
    - `message`: optional, ≤2000 characters.
    - `consent`: the literal `'on'`.
    - `locale`: `th|en`.
    - `sourcePath`: starts with `/`, ≤300 characters.
    - `utmSource`, `utmMedium`, `utmCampaign`: optional, ≤100 characters each.
    - `startedAt`: a number (epoch ms).
    - `hp`: the honeypot, must be empty.
  - `type LeadInput = z.infer<typeof leadSchema>`.
  - `clientIp(h: Headers): string`. Returns the **last** comma-separated entry of `x-forwarded-for`, trimmed; else `x-real-ip`; else `'local'`.
  - `ipHash(ip: string): string`, a sha256 hex of `PAYLOAD_SECRET + ip`.
  - `checkRateLimit(payload, ipHash, now: Date): Promise<boolean>`. True while fewer than `Number(process.env.LEAD_RATE_LIMIT ?? 5)` leads have this `ipHash` with `createdAt` within the last hour.
  - `createLead(payload, input: LeadInput, ctx: { ip: string; now: Date }): Promise<{ ok: true; id: string | number } | { ok: false; error: 'spam' | 'rate' }>`.
    - The honeypot is filled, or less than 3000 ms has passed since `startedAt`: return `{ ok: false, error: 'spam' }`. Store nothing, but the visitor still sees success (do not tip off bots).
    - The rate limit is exceeded: return `'rate'`.
    - Otherwise create the lead with `overrideAccess: true`, setting `consent: true` and `consentAt: now`.
  - `submitLead(prev: LeadState, formData: FormData): Promise<LeadState>` (server action), where `type LeadState = { status: 'idle' } | { status: 'ok'; service: string; locale: string } | { status: 'error'; fieldErrors?: Record<string, string>; formError?: 'rate' | 'server' }`. Error values are dictionary keys, not text.
    - It uses `headers()` for the IP.
    - When `sourcePath` is missing (no JS), it falls back to the `referer` header path.
    - It maps a `'spam'` result to `{ status: 'ok' }`.

- [ ] **Step 1: Write the unit tests** (`tests/unit/leads.test.ts`):

```ts
it('needs email or phone', () => {
  const base = { name: 'Pat', service: 'seo', consent: 'on', locale: 'th', sourcePath: '/', startedAt: 0, hp: '' }
  expect(leadSchema.safeParse(base).success).toBe(false)
  expect(leadSchema.safeParse({ ...base, phone: '081 234 5678' }).success).toBe(true)
})
it('requires consent', () => { /* same base + email, consent missing → false */ })
it('normalises a bare website', () => { expect(leadSchema.parse({ ...ok, website: 'example.com' }).website).toBe('https://example.com') })
it('rate-limit key is the proxy-appended address', () => {
  expect(clientIp(new Headers({ 'x-forwarded-for': '1.2.3.4, 203.0.113.9' }))).toBe('203.0.113.9')   // Review Focus 2
  expect(clientIp(new Headers())).toBe('local')
})
```

- [ ] **Step 2: Write the int tests** (`tests/int/leads.int.test.ts`):

```ts
it('creates a lead with consent timestamp', async () => { /* createLead(valid, {ip:'9.9.9.9', now}) → ok; doc.consent true, consentAt == now, status 'new', ipHash !== '9.9.9.9' */ })
it('drops honeypot and too-fast submits silently', async () => { /* hp:'x' → {ok:false,error:'spam'}; startedAt = now-1000 → spam; count unchanged */ })
it('allows 5 per hour per IP, then refuses', async () => { /* process.env.LEAD_RATE_LIMIT='5'; 5× ok, 6th → 'rate'; other IP → ok */ })
it('anonymous and editor cannot read leads', async () => {
  await expect(payload.find({ collection: 'leads', overrideAccess: false })).rejects.toThrow()
  await expect(payload.find({ collection: 'leads', overrideAccess: false, user: editor })).rejects.toThrow()
})
```

- [ ] **Step 3: Write the e2e test** (`tests/e2e/leads-api.spec.ts`), for Review Focus 1:
  - anonymous `POST /api/leads` with a JSON body gets a status of 403 or 401;
  - `GET /api/leads` gets 403 or 401;
  - `POST /api/graphql` with `mutation { createLead(data:{name:"x",service:seo,consent:true}) { id } }` returns `errors` and no `data.createLead`.
- [ ] **Step 4:** Run `npm test`, `npm run test:int` and `npx playwright test leads-api`. Expected: FAIL.
- [ ] **Step 5:** Implement. Register `Leads` in `payload.config.ts`. Add `zod` with `npm i zod`.
- [ ] **Step 6:** Run the three commands again. Expected: PASS.
- [ ] **Step 7:** Run `npx payload migrate:create leads` and `generate:types`.
- [ ] **Step 8:** Commit: `feat: leads collection, validated server action, honeypot/min-time/rate limit`.

### Task 3: Lead forms (full form and two-step homepage)

**Files:**
- Create:
  - `src/components/leads/LeadForm.tsx`
  - `src/components/leads/UtmCapture.tsx`
  - `tests/e2e/lead-forms.spec.ts`
  - `tests/e2e/helpers/db.ts`
- Modify:
  - `src/components/home/AuditForm.tsx`
  - `Hero.tsx` and `FinalCta.tsx` (pass `dict.form`)
  - `src/i18n/th.json` and `en.json` (new `form` key)
  - `src/lib/analytics.ts` (no change in signature)
  - `[locale]/layout.tsx` (mount `<UtmCapture />`)
  - `global.css` (step-2 sheet rules in `@layer components`)

**Interfaces:**
- **Consumes:**
  - `submitLead` and `LeadState` (Task 2);
  - `track()` (Plan 1).
- **Produces:**
  - `LeadForm({ variant, locale, t, defaults }: { variant: 'full' | 'audit'; locale: Locale; t: Dictionary['form']; defaults?: { website?: string } })`.
    - `full` has every field from spec §12.
    - `audit` is the same minus `company`, with `website` prefilled.
    - Plan 3 mounts `variant="full"`.
  - Dictionary `form`, with labels, placeholders, the five service option labels, consent text (containing a link to `localizePath('/privacy', locale)`), submit, sending, success title and body, and error keys `required`, `contact`, `email`, `rate` and `server`.
- **Form behaviour:**
  - Uses `useActionState(submitLead, { status: 'idle' })` and `<form action={formAction}>`, so the form still posts without JS (spec §12).
  - The submit button is `disabled` while `isPending` (Review Focus 5).
  - Hidden inputs:
    - `locale`;
    - `sourcePath` (`location.pathname` on mount);
    - the three `utm*` fields (read from sessionStorage key `k10_utm`);
    - `startedAt` (`Date.now()` on mount; server-rendered as the render time for no-JS);
    - `hp`, a text input wrapped in a `div` with `aria-hidden`, `tabIndex={-1}`, `autoComplete="off"` and class `sr-only`-style off-screen positioning.
  - On the transition to `status:'ok'`, call `track('generate_lead', { service, locale })` exactly once, in a `useEffect` keyed on the state object. Then show the success message in place.
- **UtmCapture:**
  - on the first page view of the session, if `k10_utm` is unset, store `{ utm_source, utm_medium, utm_campaign }` from `location.search`;
  - it renders `null`.
- **Two-step homepage (spec §12):**
  - `AuditForm` keeps exactly the step-1 markup (the visual test must still pass).
  - Give its input `name="website"`.
  - Without JS, the form submits `GET` to `localizePath('/contact', locale)`, which Plan 3 builds; that page prefills from `?website=`.
  - With JS, the submit calls `preventDefault()`, `track('audit_url_submit', { locale })` (unchanged), and opens step 2:
    - a `<div role="dialog" aria-modal="false" aria-labelledby>` rendered right after the form, with `.lead-step2` styling;
    - at ≥901px it is inline below the form;
    - at ≤900px it is a fixed bottom sheet (max-height 85dvh, scrollable, a backdrop button that closes it);
    - the close button and Esc close it;
    - focus moves to the name field on open.
  - It contains `<LeadForm variant="audit" defaults={{ website }} />`.

- [ ] **Step 1: Write the e2e tests** (`tests/e2e/lead-forms.spec.ts`). `helpers/db.ts` exports `leadsByEmail(email)` and `deleteLeads(emailLike)`, which use `pg` against `DATABASE_URL`.

```ts
test('step 1 alone stores nothing; step 2 stores one lead with context', async ({ page }) => {
  const email = `e2e-${Date.now()}@k10.test`
  await page.goto('/?utm_source=fb&utm_medium=cpc&utm_campaign=launch', { waitUntil: 'networkidle' })
  await page.locator('#site').fill('example.com'); await page.locator('.hero-form button').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await leadsByEmail(email)).toHaveLength(0)
  const dlg = page.getByRole('dialog')
  await dlg.getByLabel(/ชื่อ/).fill('E2E'); await dlg.getByLabel(/อีเมล/).fill(email)
  await dlg.getByLabel(/บริการ/).selectOption('aeo'); await dlg.getByRole('checkbox').check()
  await page.waitForTimeout(3100)                                   // min fill time
  await dlg.getByRole('button', { name: /ส่ง/ }).dblclick()         // Review Focus 5
  await expect(dlg.getByText(/ขอบคุณ/)).toBeVisible()
  const rows = await leadsByEmail(email)
  expect(rows).toHaveLength(1)
  expect(rows[0]).toMatchObject({ locale: 'th', source_path: '/', utm_source: 'fb', utm_medium: 'cpc', utm_campaign: 'launch', website: 'https://example.com', service: 'aeo' })
})
test('consent and contact are required', async ({ page }) => { /* submit without consent → error text from dict, no row */ })
test('/en step 2 stores locale en and English copy only', async ({ page }) => { /* dialog text has no Thai script */ })
test('mobile: step 2 is a bottom sheet that Esc closes', async ({ page, isMobile }) => { /* skip desktop; dialog box bottom == viewport bottom; Esc → hidden */ })
test('generate_lead fires once', async ({ page }) => { /* GA :3001 server like analytics.spec; dataLayer has exactly one generate_lead {service:'seo',locale:'th'} */ })
```

  Delete the test leads in `afterAll` with `deleteLeads('e2e-%@k10.test')`.

- [ ] **Step 2:** Run `npx playwright test lead-forms`. Expected: FAIL.
- [ ] **Step 3:** Implement. Keep the sheet CSS in `@layer components`, next to the hero-form rules.
- [ ] **Step 4:** Run `npx playwright test lead-forms home-visual home-seo analytics` and `npm test`. Expected: PASS, with the homepage visual ratios unchanged.
- [ ] **Step 5:** Commit: `feat: two-step audit form and full lead form with UTM, consent and GA generate_lead`.

### Task 4: Admin dashboard

**Files:**
- Create:
  - `src/admin/leadStats.ts`
  - `src/admin/charts.tsx`
  - `src/admin/LeadsDashboard.tsx`
  - `tests/unit/leadStats.test.ts`
  - `tests/e2e/admin-dashboard.spec.ts`
  - `tests/e2e/helpers/admin.ts`
- Modify:
  - `payload.config.ts` (`admin.components.beforeDashboard: ['/admin/LeadsDashboard#LeadsDashboard']`, then `npx payload generate:importmap`)

**Interfaces:**
- **Produces** (`leadStats.ts`; pure functions over `{ createdAt: string; service: string; sourcePath: string; locale: string }[]`):
  - `weeklyCounts(leads, now: Date, weeks = 12, locale?: 'th' | 'en'): { weekStart: string; count: number }[]`.
    - Weeks start on Monday 00:00 in Asia/Bangkok (UTC+7, no DST).
    - Oldest first, exactly `weeks` entries, with zero-filled weeks.
  - `countBy(leads, key: 'service' | 'sourcePath', since: Date): { key: string; count: number }[]`, sorted by count descending, ties broken by key ascending.
- **`LeadsDashboard({ payload, user, searchParams })`:**
  - Returns `null` unless `user?.role === 'admin'`.
  - Queries leads from the last 90 days with `depth: 0` and `select` limited to the four fields.
  - Renders four widgets, with headings in Thai (the admin is Thai-first):
    - **Leads per week:** `LineChart`, with links `?leadsLocale=th|en|all` as the filter;
    - **Leads by service, 90 days:** `BarList`;
    - **Top source pages, 90 days:** a table, top 10;
    - **Waiting for follow-up:** `status = new`, oldest first, limit 10, each linking to `/admin/collections/leads/<id>`.
- **`charts.tsx`:**
  - `LineChart({ points: {label, value}[] })` is a 600×180 SVG polyline with point labels;
  - `BarList({ rows })` is a set of div bars;
  - both are plain server components.

- [ ] **Step 1: Write the unit tests.**

```ts
const now = new Date('2026-12-16T05:00:00Z')            // Wed 12:00 Bangkok
it('buckets by Bangkok Monday weeks, zero-filled, oldest first', () => {
  const w = weeklyCounts([{ createdAt: '2026-12-14T17:30:00Z' /* Tue 00:30 BKK */ }, { createdAt: '2026-12-14T16:30:00Z' /* Mon 23:30 BKK */ }, { createdAt: '2026-12-01T00:00:00Z' }].map(fill), now)
  expect(w).toHaveLength(12)
  expect(w.at(-1)).toEqual({ weekStart: '2026-12-14', count: 2 })
  expect(w.at(-3)).toEqual({ weekStart: '2026-11-30', count: 1 })
})
it('filters by locale', () => { /* one en lead → weeklyCounts(..., 'en') total 1 */ })
it('countBy sorts by count then key and respects since', () => { /* … */ })
```

- [ ] **Step 2: Write the e2e test.**
  - `helpers/admin.ts` exports `adminSession(request)`. It logs in with `LOCAL_ADMIN_EMAIL`/`LOCAL_ADMIN_PASSWORD` from `.env`; if `/api/users` has no users, it first calls `/api/users/first-register`. It returns its cookies.
  - It also exports `makeEditor(request)`.
  - **Admin:** seed 3 leads through `helpers/db.ts` (services `seo, seo, aeo`, source `/e2e-dash`). Then, as admin, `/admin` shows the "Waiting for follow-up" widget containing the seeded names, and the "by service" widget shows `seo` before `aeo`.
  - **Editor:** an editor session sees none of the four headings, and `GET /api/leads` returns 403 (Review Focus 1).
- [ ] **Step 3:** Run them. Expected: FAIL.
- [ ] **Step 4:** Implement.
- [ ] **Step 5:** Run `npm test` and `npx playwright test admin-dashboard`. Expected: PASS.
- [ ] **Step 6:** Commit: `feat: admin lead dashboard (weekly, by service, top sources, follow-up)`.

### Task 5: Posts and case studies collections, cached content layer

**Files:**
- Create:
  - `src/collections/Posts.ts`
  - `src/collections/CaseStudies.ts`
  - `src/lib/cms.ts`
  - `tests/int/content.int.test.ts`
- Modify: `payload.config.ts`.

**Interfaces:**
- **Posts** (spec §9). These fields are `localized`:
  - `title`*;
  - `slug`*: unique per locale, `/^[a-z0-9฀-๿-]+$/`, lowercase. Thai letters are allowed so the Thai post can be `seo-คืออะไร` (spec §3); English is ASCII;
  - `excerpt`*;
  - `body` (Lexical, with `HeadingFeature({ enabledHeadingSizes: ['h2','h3','h4'] })`, because the page owns the h1);
  - `author` (default `ทีม Koon10` or `Koon10 team`);
  - `faq[]` (`question`, `answer`);
  - `seo` group: `metaTitle`, `metaDescription`, `ogImage` (upload).

  These are not localised:
  - `cover` (upload);
  - `publishedAt`* (date);
  - `category` (select `seo|aeo|web-design|news`);
  - `tags` (text, `hasMany`).

  Also:
  - `versions: { drafts: true }`;
  - access: read is public for published documents (`_status = published`), `isAdminOrEditor` sees drafts and writes;
  - `afterChange` and `afterDelete` call `revalidateTag('posts', 'max')`, skipped when `req.context.disableRevalidate`.
- **CaseStudies** (spec §9):
  - `client`* and `slug`* (ASCII, not localised);
  - localised: `industry`, `challenge`, `approach` (Lexical), `results[]` (`label`, `value`, `period`), `testimonial` group (`quote`, `name`, `role`), `seo` group;
  - not localised: `services` (select `hasMany`: `web-design|seo|aeo`), `cover`, `gallery` (upload `hasMany`), `isPlaceholder` (checkbox, default `true`);
  - hooks call `revalidateTag('case-studies', 'max')`.
- **Produces** (`src/lib/cms.ts`). Every function is wrapped in `unstable_cache(fn, [name], { tags: [...] })`:
  - `listPosts(locale): Promise<PostCard[]>`: published posts whose `title` exists in this locale, sorted by `publishedAt` descending, where `PostCard = { id, title, slug, excerpt, publishedAt, updatedAt, cover? }`;
  - `getPost(locale, slug): Promise<PostFull | null>`;
  - `postPaths(id): Promise<{ th?: string; en?: string }>`: one query with `locale: 'all'`; each path is `/blog/<slug>` or `/en/blog/<slug>`, present only when that locale has a title and slug;
  - `listCaseStudies(locale)` and `getCaseStudy(locale, slug)`: same rules, and they also exclude `isPlaceholder: true`;
  - `sitemapContent(): Promise<{ th?: string; en?: string; lastModified: string }[]>`: posts and case studies with their locale paths.

- [ ] **Step 1: Write the int tests.** The test calls the uncached inner functions, exported as `_listPosts` etc.

```ts
it('lists only published posts with a title in that locale', async () => {
  // A: published th+en; B: published th only; C: draft th+en
  expect((await _listPosts('th')).map((p) => p.slug)).toEqual(['a-th', 'b-th'])
  expect((await _listPosts('en')).map((p) => p.slug)).toEqual(['a-en'])           // Review Focus 4
})
it('postPaths pairs per-locale slugs and omits a missing locale', async () => {
  expect(await _postPaths(B.id)).toEqual({ th: '/blog/b-th' })
})
it('same slug allowed across locales, rejected twice in one locale', async () => { /* … */ })
it('placeholder case studies are hidden', async () => { /* … */ })
it('slug rejects spaces and uppercase', async () => { /* 'SEO Guide' → throws */ })
```

  Hooks run outside Next in these tests, so create documents with `context: { disableRevalidate: true }`.
- [ ] **Step 2:** Run `npm run test:int`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm run test:int`. Expected: PASS.
- [ ] **Step 5:** Run `npx payload migrate:create content` and `generate:types`.
- [ ] **Step 6:** Commit: `feat: localised posts and case studies with cached, tag-revalidated queries`.

### Task 6: Blog and case-study pages, metadata, JSON-LD, sitemap, language switch

**Files:**
- Create:
  - `src/app/(frontend)/[locale]/blog/page.tsx`
  - `blog/[slug]/page.tsx`
  - `work/[slug]/page.tsx`
  - `src/components/content/PostBody.tsx`
  - `tests/e2e/blog.spec.ts`
- Modify:
  - `src/seo/metadata.ts`
  - `src/seo/jsonld.ts`
  - `src/app/sitemap.ts`
  - `src/components/layout/LangSwitch.tsx`
  - `src/i18n/*.json` (`blog` key: index title and intro, "updated", "by", breadcrumbs, FAQ heading)
  - `tests/unit/seo.test.tsx`

**Interfaces:**
- **Consumes:** `cms.ts` (Task 5); `buildMetadata`, `breadcrumbJsonLd`, `faqJsonLd` and `JsonLd` (Plan 1).
- **Produces:**
  - `buildMetadata({ …, alternates?: { th?: string; en?: string } })`. When `alternates` is given, it is used instead of the same-path pairing: `languages` lists only the locales present, `x-default` is the Thai path when one exists, and the canonical is the current locale's path.
  - `articleJsonLd({ post, locale, url }): object`. It is `@type: 'Article'` with `headline`, `description`, `datePublished`, `dateModified`, `author: { @type: 'Organization', name }`, `publisher` (the Plan 1 org id), `image` (cover) and `inLanguage`.
  - `sitemap()`. It extends Plan 1's static entries:
    - each `sitemapContent()` item becomes an entry for each locale present, with `alternates.languages` and `lastModified`;
    - the `/blog` index is added in both locales;
    - root `<loc>` entries have no trailing slash, and `x-default` is included (Plan 1 deferred minor 9).
- **Route rules:**
  - The blog and work pages set `export const dynamicParams = true`.
  - `generateStaticParams` returns `[]` (see the plan ruling).
  - Unknown slugs and placeholder case studies give `notFound()`.
  - Each page: one `<h1>` (the title), breadcrumbs (Home › Blog › title), the cover through `Img` (`preload` only for the cover), `PostBody`, the FAQ as `<details>`, and JSON-LD for `Article`, `BreadcrumbList` and (when `faq` exists) `FAQPage`.
  - `PostBody` wraps `RichText` from `@payloadcms/richtext-lexical/react` in a `max-w-[720px]` prose container styled with utilities.
  - The layout is functional. Its final look comes from the Plan 3 prototype.
- **LangSwitch, equivalent page (spec §10):**
  - The server-rendered default stays as it is: strip or add `/en`.
  - On mount, if `document.querySelector('link[rel=alternate][hreflang="<other>"]')` exists, use its pathname.
  - Otherwise, on a `/blog/*` or `/work/*` page, fall back to that locale's index (`/en/blog` or `/blog`).

- [ ] **Step 1: Unit tests** in `seo.test.tsx`:
  - `buildMetadata` with `alternates: { th: '/blog/b-th' }` returns `languages` equal to `{ th: …, 'x-default': … }` and no `en`;
  - `articleJsonLd` includes `datePublished`, `inLanguage: 'th'` and an `author.name`;
  - the sitemap root has no trailing slash and has `x-default`.
- [ ] **Step 2: E2E** (`blog.spec.ts`). Seed through `helpers/admin.ts` REST calls:
  - post A in th and en, with Thai slug `ทดสอบ-seo` and English slug `test-seo`, plus 2 FAQ items;
  - post B in Thai only.

  Then check:
  - the percent-encoded `/blog/%E0%B8%97…-seo` returns 200, and its canonical equals the same percent-encoded absolute URL, with no redirect (Review Focus 3);
  - `/en/blog/test-seo` has hreflang `th` pointing at the Thai URL;
  - `/en/blog/<B slug>` returns 404, and B is absent from `/en/blog` and from the English sitemap entries (Review Focus 4);
  - the language switch on the B Thai page has an href of `/en/blog`;
  - the language switch on A Thai points to `/en/blog/test-seo`;
  - the JSON-LD types on A are `Article`, `BreadcrumbList` and `FAQPage`;
  - there is exactly one `h1`;
  - after `PATCH`ing A's Thai title through REST, the page shows the new title within 10 s (`expect.poll`) — spec §17, "editing updates the live page".

  Clean up both posts in `afterAll`.
- [ ] **Step 3:** Run `npm test` and `npx playwright test blog seo locale`. Expected: FAIL.
- [ ] **Step 4:** Implement.
- [ ] **Step 5:** Run them again. Expected: PASS.
- [ ] **Step 6:** Commit: `feat: bilingual blog and case-study pages with Article/Breadcrumb/FAQ JSON-LD and per-locale alternates`.

### Task 7: Launch articles (seed) and performance gate on a post

**Files:**
- Create:
  - `scripts/seed-posts.mjs`
  - `scripts/seed-posts.json`
  - `src/lib/lexical.ts`
  - `tests/unit/lexical.test.ts`
- Modify:
  - `scripts/lighthouse.mjs` (add a post URL)
  - `package.json` (`"seed:posts"`)

**Interfaces:**
- `blocksToLexical(blocks: ({ h2: string } | { h3: string } | { p: string } | { ul: string[] })[]): SerializedEditorState`. It produces the root → heading/paragraph/list nodes that Payload Lexical accepts.
- **`seed-posts.mjs [baseUrl]`** (default `http://localhost:3000`):
  - logs in with `LOCAL_ADMIN_*` through REST;
  - for each post in the JSON, upserts by the Thai slug (`GET /api/posts?where[slug][equals]=…&locale=th`, then `POST` or `PATCH`);
  - writes `locale=th`, then `PATCH`es `locale=en`, with `_status: 'published'`;
  - is idempotent;
  - works against the Docker stack (`https://localhost`, with `NODE_TLS_REJECT_UNAUTHORIZED=0`).
- **Content: two posts, each 900–1,300 words per language.**

  | Post | Thai slug and title | English slug and title |
  |---|---|---|
  | 1 | `seo-คืออะไร`, "SEO คืออะไร? คู่มือฉบับเข้าใจง่ายสำหรับธุรกิจ" | `what-is-seo` |
  | 2 | `aeo-คืออะไร`, "AEO คืออะไร? ทำให้ AI แนะนำธุรกิจของคุณ" | `what-is-aeo` |

  - Both open with a 40–60 word direct answer (spec §10, AEO pattern).
  - Use H2 sections, with 4–5 FAQ items each.
  - Use `docs/research/2026-12-11-how-ai-recommends-businesses.md` as the AEO source.
  - Use no figures that are not in the homepage or that research document.
  - Category `seo` or `aeo`; author is the default.

- [ ] **Step 1: Unit test.** `blocksToLexical([{ h2: 'A' }, { p: 'b' }, { ul: ['x', 'y'] }])` gives `root.children` with the types `['heading', 'paragraph', 'list']`, heading `tag: 'h2'`, and 2 `listitem` children.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5: Write the article JSON and run the seed** against dev (`npm run seed:posts`). Open both posts in both locales.
  - Expected: the H1, direct answer, H2s, FAQ and JSON-LD are present.
  - No Thai script appears on the English pages (reuse the check from `seo.spec.ts` `/en is a real English page` against `/en/blog/what-is-seo`).
- [ ] **Step 6: Extend the Lighthouse gate.**
  - `lighthouse.mjs` also audits `/blog/seo-คืออะไร`, percent-encoded.
  - Each URL is audited for score ≥95 and CLS <0.05.
  - The JS budget is checked only on `/`.
- [ ] **Step 7:** Commit: `content: seed SEO/AEO launch articles (draft for owner review); perf gate covers a post`.

### Task 8: Plan 1 deferred minors

**Files:**
- Modify:
  - `[locale]/layout.tsx`
  - `[locale]/[...rest]/page.tsx`
  - `not-found.tsx`
  - `ServiceTabs.tsx`
  - `HeroSlider.tsx`
  - `ScrollReveal.tsx`
  - `ChatToggle.tsx`
  - `MobileServiceCards.tsx`
  - `src/lib/html.ts`
  - `next.config.ts`
  - `Caddyfile`
  - `scripts/backup.sh`
  - `src/payload.config.ts`
  - `README.md`
- Test:
  - `tests/e2e/hardening.spec.ts`
  - `tests/unit/config.test.ts`

The changes, one bullet per Plan 1 deferred minor:
- **404 server HTML (minor 1):** `/enterprise` returns a server-rendered 404 that contains `lang="th"`, the header and a home link in the HTML itself, not only after hydration.
  - Remove `dynamicParams = false` from the `[locale]` layout (it already calls `notFound()` for bad locales).
  - The catch-all `[...rest]` page calls `notFound()`.
  - Test with JS disabled: the 404 body contains `<header` and an `<a href="/">`.
- **ServiceTabs `.static` (minor 2):** recompute `.static` and auto-advance whenever the `(max-width: 900px)` media query changes.
  - Test: load at 390, resize to 1440, then assert that `[data-tabs]` lacks `static` and the active bar animates (`animationName === 'svcfill'`).
- **Hero autoplay (minor 3):** `focusin` stops it and `focusout` resumes it.
  - Test: focus `.next` and wait 4 s; the active dot is unchanged.
- **`html()` (minor 4):** rename it to `trustedHtml(s: string)`, with a comment: "Only for strings from `src/i18n/*.json` (repo-owned). Never pass CMS or user input — use Lexical `RichText`." Update the callers.
- **Ops hardening (minor 5):**
  - `next.config.ts`: `poweredByHeader: false`.
  - `Caddyfile`:
    - `Strict-Transport-Security "max-age=31536000"` (only when `SITE_HOST` is not `localhost`; use a Caddy `@notlocal` matcher);
    - `X-Content-Type-Options nosniff`;
    - `Referrer-Policy strict-origin-when-cross-origin`;
    - `Cache-Control "public, max-age=31536000, immutable"` on `/api/media/file/*` (spec §8, long cache for `/media`).
  - `backup.sh`: `umask 077`.
  - `payload.config.ts`: in production, throw at startup if `PAYLOAD_SECRET` is shorter than 32 characters or equals `change-me`. Unit test: export `assertSecret(secret, env)` and check that it throws.
- **README (minor 6):** replace `web/README.md` with a short operator guide covering:
  - the dev DB (5433) and `npm run dev`;
  - tests (unit, int, e2e, perf);
  - `docker compose --env-file .env.prod up -d --build`;
  - that `NEXT_PUBLIC_*` values are baked in at build;
  - creating migrations;
  - `seed:posts`;
  - backup and restore.
- **Effect cleanup (minor 7):** these client components fully clean up on unmount:
  - `ScrollReveal` cancels its rAF ids and removes `.motion`;
  - `ChatToggle` and `HeroSlider` use `addEventListener` and remove the listeners;
  - `MobileServiceCards` removes the image `load` listeners in `stop()`.

  No new test; the existing interaction tests must stay green.
- **`<Analytics />` (minor 8):** move it inside `<body>`. The existing analytics e2e must still pass.
- **Sitemap (minor 9):** done in Task 6.

- [ ] **Step 1:** Write `hardening.spec.ts` (the 404, tabs and hero cases) and `config.test.ts` (`assertSecret`). Run them. Expected: FAIL.
- [ ] **Step 2:** Implement every bullet above.
- [ ] **Step 3:** Run `npm test` and `npx playwright test`. Expected: PASS.
- [ ] **Step 4:** Commit: `fix: Plan 1 deferred review minors (SSR 404, tabs on resize, hero focus pause, ops hardening, README)`.

### Task 9: Production stack verification

**Files:**
- Modify: `tests/e2e/review-fixes.spec.ts` (only if a production-only check is added).

- [ ] **Step 1:** Rebuild and start the stack: `docker compose --env-file .env.prod up -d --build`. Expected:
  - the app logs show the new migrations applied (`foundations`, `leads`, `content`);
  - `/admin` loads;
  - the existing local admin still logs in and has role `admin`.
- [ ] **Step 2:** Run `NODE_TLS_REJECT_UNAUTHORIZED=0 node scripts/seed-posts.mjs https://localhost`. Expected: both posts exist in both locales.
- [ ] **Step 3:** Run `PLAYWRIGHT_BASE_URL=https://localhost npx playwright test`. Expected: PASS. Tests that need the :3001 GA server or a dev-only DB helper skip themselves when `PLAYWRIGHT_BASE_URL` is set.
- [ ] **Step 4:** Run `npm run perf`. Expected: PASS for `/`, `/en` and the post.
- [ ] **Step 5: Check the spec §17 items this plan owns, by hand:**
  - submit a lead from `/en/?utm_source=x` (step 2) on the stack;
  - it appears in `/admin` with locale `en`, sourcePath and UTM values;
  - `curl -sk https://localhost/api/leads` is 403;
  - the dashboard counts it;
  - `scripts/backup.sh` then `restore.sh` keeps the lead.
- [ ] **Step 6:** Commit any test-only changes: `test: plan 2 production-stack checks`.
- [ ] **Step 7: ★ Owner review.** Send the owner:
  - screenshots of the two-step form (390 and 1440 px), a blog post, and the dashboard with seeded leads;
  - the Lighthouse numbers;
  - links to the two articles in both languages, for copy review.
