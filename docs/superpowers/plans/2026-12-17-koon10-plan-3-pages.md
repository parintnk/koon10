# Koon10 Plan 3: designed pages, no-JS lead form, launch checks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the site:
- the three service pages, `/pricing`, `/about`, `/contact`, `/work` and `/privacy` in Thai and English;
- a lead form that also works without JavaScript;
- real links in the header and footer;
- the final blog and case-study look;
- an owner review (★) of every new page before the wiring is finished;
- the 9 minors deferred from Plan 2's final review;
- the spec §17 acceptance checks on the Docker stack.

**Architecture:**
- **Marketing pages** are Server Components with copy in `src/i18n/th.json` / `en.json`. This follows spec §9: marketing copy lives in code plus the dictionaries.
- **Shared page parts** live in `src/components/page/`: hero, section, steps, breadcrumbs and FAQ. The service pages share one template, `[locale]/services/[service]/page.tsx`, with `dynamicParams = false` on that segment only. This is safe because its params are a fixed list; the Plan 2 bug came from setting it on the `[locale]` layout.
- **One list of static routes** (`src/i18n/pages.ts`) feeds the sitemap, `llms.txt`, the e2e page sweep and the Lighthouse script.
- **The lead form** keeps its client-side behaviour (Plan 2). Before hydration it posts to a server action that redirects, so a visitor without JavaScript can still send it (spec §12).

**Tech Stack:** what Plans 1 and 2 used. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-16-koon10-nextjs-site-design.md`. Read §2 (new pages), §3 (keywords), §5 (anti-goals), §6 (PDPA, plans), §10 (SEO/AEO), §11 (privacy and GA4), §12 (full form, no-JS) and §17.

**This is plan 3 of 3.** Plans 1 and 2 are merged into `master`.

**Ruling made here: the prototype ★ is reviewed on the real pages.**
- **What the spec says:** build order step 2: "The owner approves a prototype before the real build."
- **What this plan does:**
  - Tasks 1–4 build every new page with its final layout and draft TH/EN copy;
  - **Task 5 stops for the owner's ★ approval**, with screenshots and a copy file;
  - wiring and hardening (Tasks 6–8) come after the approval, and so does any redesign the owner asks for.
- **Why:** the homepage design system already exists in code (Tailwind tokens and section patterns). A separate HTML prototype would mean writing every layout and all copy twice.
- **Cost if wrong:** a page the owner rejects is reworked in TSX rather than in HTML, roughly the same effort.

## Global Constraints

- **Branch:** `feat/plan-3-pages` from `master`. The app is in `web/`.
- **Dev DB and test DB:** as in Plan 2. The dev DB is `docker compose -f docker-compose.dev.yml up -d` on port 5433; integration tests use `koon10_test` only.
- **Routes** (Thai has no prefix; English is under `/en`):
  - `/services/web-design`, `/services/seo`, `/services/aeo`;
  - `/pricing`, `/about`, `/contact`, `/work`, `/privacy`;
  - `/blog` and `/work/[slug]` already exist.
- **Metadata on every new page:**
  - `buildMetadata({ locale, path, title, description })`, which gives canonical, `th`/`en`/`x-default` alternates and OG;
  - one `<h1>`;
  - `BreadcrumbList` JSON-LD (`breadcrumbJsonLd`).
- **Copy:**
  - Thai is written natively and English is a real translation, never machine-like;
  - English pages contain no Thai script (฿ allowed);
  - **facts come only from what the homepage dictionaries already say** (plans, process steps, "ออนไลน์ใน 4–6 สัปดาห์", "เห็นผลแรกใน 90 วัน");
  - no prices, client names, numbers, guarantees ("การันตีติดหน้าแรก") or testimonials that the homepage does not already show (spec §5);
  - contacts come from `siteConfig` only.
- **Keywords (spec §3):** each listed term appears in the `<title>` and `<h1>` of its landing page:

  | Page | Thai title and h1 contain | English title and h1 contain |
  |---|---|---|
  | `/services/seo` | "รับทำ SEO" | "SEO Agency in Bangkok" |
  | `/services/aeo` | "AEO" and "AI SEO" | "AEO" |
  | `/services/web-design` | "รับทำเว็บไซต์" | "Website Design" |
  | `/pricing` | "รับทำ SEO รายเดือน" | "SEO Pricing" |

  - Body copy also uses "ทำ SEO" and "บริษัทรับทำ SEO" (seo), "SEO services in Thailand" (en/seo) and "AI SEO" (en/aeo).
- **AEO pattern (spec §10):** each service page opens with a standalone direct answer:
  - English: 40–60 words;
  - Thai: 100–300 characters;
  - followed by an FAQ of 5–8 questions.
- **Styling:**
  - Tailwind utilities and the `@theme` tokens; no Preflight;
  - reuse the homepage classes (`wrap`, `sec-head`, `btn`, `btn-ghost`, `plans`);
  - the homepage keeps passing `home-visual.spec.ts`.
- **JavaScript:** no new client components except `LeadForm`'s existing one. The homepage first-load JS stays at ≤150 kB gz.
- **Dictionaries:** identical key sets in `th.json` and `en.json` (`tests/unit/dictionaries.test.ts`).
- **Commits:** end every commit message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **A visitor without JavaScript:**
   - submitting the full form on `/contact` or `/services/seo` stores one lead and shows the success message;
   - the homepage step-1 form (GET) lands on `/contact` with the URL prefilled.

   (Task 3)
2. **A `?website=` value that is hostile or junk** (`"><script>`, `javascript:alert(1)`, 5,000 characters):
   - it is prefilled as escaped text, cut to 300 characters;
   - it never becomes a link or markup.

   (Task 3)
3. **Header anchors from an inner page:** "บริการ" on `/pricing` goes to `/#services`, and on `/en/pricing` to `/en#services`, never `/pricing#services`. (Task 1)
4. **Unknown or prefixed service URLs:**
   - `/services/ppc` and `/en/services/xyz` give 404, not 500;
   - `/th/services/seo` 301-redirects to `/services/seo`.

   (Task 2)
5. **The language switch on inner pages:**
   - `/services/aeo` ↔ `/en/services/aeo`, and `/privacy` ↔ `/en/privacy`, same page;
   - `/contact?website=x` switches to `/en/contact` (the query is dropped).

   (Task 1)

---

### Task 1: Route list, inner-page parts, real nav and footer links

**Files:**
- Create:
  - `src/i18n/pages.ts`;
  - `src/components/page/parts.tsx`;
  - `tests/e2e/pages.spec.ts`;
  - `tests/e2e/helpers/thai.ts`.
- Modify:
  - `src/i18n/th.json`, `src/i18n/en.json` (nav, mobile, footer hrefs; `pages.common`);
  - `src/components/layout/Header.tsx`, `Footer.tsx`, `LangSwitch.tsx`;
  - `src/i18n/routing.ts`;
  - `src/app/sitemap.ts`;
  - `src/app/(frontend)/llms.txt/route.ts`;
  - `scripts/lighthouse.mjs`;
  - `tests/e2e/seo.spec.ts` (import `thaiOnPage` from the helper).
- Test:
  - `tests/unit/routing.test.ts`;
  - `tests/e2e/pages.spec.ts`;
  - `tests/e2e/chrome.spec.ts`.

**Interfaces:**
- Produces:
  - `SERVICES = ['web-design','seo','aeo'] as const`;
  - `type Service = (typeof SERVICES)[number]`;
  - `STATIC_PATHS: string[]`, in this order: `/`, then the three `/services/*`, then `/pricing`, `/about`, `/contact`, `/work`, `/blog`, `/privacy`;
  - `PageHero({ crumbs, h1, intro?, children? })`, which renders the visible breadcrumbs plus the hero;
  - `Section({ h2, children, id? })`;
  - `Steps({ items: { h3: string; p: string }[] })`;
  - `FaqList({ title, items: { q: string; a: string }[] })`, using native `<details>`;
  - `thaiOnPage(page): Promise<string[]>` in the e2e helper;
  - dictionary keys:
    - `pages.common.{home, services, faqTitle}`;
    - `nav.links[].href` and `nav.mobile[].href`, which become locale-neutral paths;
    - `footer.cols[].links[][0]` likewise.
- Consumes: `localizePath`, `buildMetadata`, `breadcrumbJsonLd`, `sitemapEntries` (Plans 1 and 2).

- [ ] **Step 1: Write failing tests**
  - **Routing:** add to `tests/unit/routing.test.ts`:

    ```ts
    expect(localizePath('/#services', 'en')).toBe('/en#services')
    expect(localizePath('/#services', 'th')).toBe('/#services')
    expect(localizePath('/pricing', 'en')).toBe('/en/pricing')
    ```

  - **Nav:** add to `chrome.spec.ts`. On `/blog` (an inner page that exists today):
    - header link "บริการ" has `href="/#services"`;
    - the footer link with text "นโยบายความเป็นส่วนตัว" has `href="/privacy"`;
    - no footer or header `a[href="#"]` remains;
    - on `/en/blog` the same links are `/en#services` and `/en/privacy`.
  - **Page sweep:** create `pages.spec.ts` with `const PAGES = ['/blog']` (later tasks append to it). For each path × locale:
    - status 200;
    - `h1` count 1;
    - `link[rel=canonical]` equals the localized absolute URL;
    - `hreflang` `th`, `en` and `x-default` are present;
    - JSON-LD includes `BreadcrumbList`;
    - for English, `thaiOnPage` is `[]`;
    - the language-switch link points to the same path in the other locale (query dropped).

    Also: `/sitemap.xml` contains every entry of `STATIC_PATHS` in both locales.

- [ ] **Step 2: Run and see RED**

  Run: `npm test -- routing && npx playwright test chrome pages --project desktop`
  Expected:
  - `localizePath('/#services','en')` returns `/en/#services` or fails;
  - the footer still has `#` links;
  - the sitemap is missing `/pricing`.

- [ ] **Step 3: Implement**
  - **`localizePath`:** keep a `#fragment` attached without an extra slash.
  - **Header and footer:** render every href through `localizePath(href, locale)`.
  - **Header nav:**

    | Label | Href |
    |---|---|
    | บริการ | `/#services` |
    | AEO | `/services/aeo` |
    | ผลงาน | `/work` |
    | แพ็กเกจ | `/pricing` |
    | คลังความรู้ | `/blog` |

    The mobile menu uses the same list. The CTA stays `/#audit`.
  - **Footer columns:**
    - Services: `/services/web-design`, `/services/seo`, `/services/aeo`, `/#audit`;
    - Company: `/about`, `/work`, `/pricing`, `/contact`;
    - Knowledge: `/blog`, `/blog/aeo-คืออะไร` ("คู่มือ AEO"), `/#faq`.
  - **Footer bottom:** privacy links to `/privacy`. **Remove the `terms` link and key**: the spec has no terms page. Record this in the ledger as a ruling.
  - **`LangSwitch`:** for non-CMS paths, keep the current pairing and drop the query string.
  - **Sitemap:** use `sitemapEntries(STATIC_PATHS)` plus the content entries.
  - **`llms.txt`:** list the service pages, pricing, about, contact and blog in both languages.
  - **`lighthouse.mjs`:** add `/services/aeo` (spec §17). The JS budget still applies only to `/`.
  - **`parts.tsx`:** spacing and type follow the homepage `sec-head` and `wrap`.

- [ ] **Step 4: GREEN**

  Run: `npm test && npx playwright test chrome pages home-visual`
  Expected: all pass. The new sitemap paths 404 until their tasks land; that is fine, because the sitemap test reads only the XML.

- [ ] **Step 5: Commit** `feat: route list, inner-page parts, real header and footer links`

---

### Task 2: Service pages (web design, SEO, AEO)

**Files:**
- Create: `src/app/(frontend)/[locale]/services/[service]/page.tsx`.
- Modify:
  - `src/seo/jsonld.ts` (`serviceJsonLd`);
  - `th.json`, `en.json` (`servicePages`);
  - `tests/unit/seo.test.tsx`;
  - `tests/unit/dictionaries.test.ts`;
  - `tests/e2e/pages.spec.ts`.
- Test:
  - `tests/e2e/services.spec.ts`;
  - the unit tests above.

**Interfaces:**
- Consumes: Task 1 parts, `SERVICES`, `LeadForm` (`variant="full"`, Plan 2), `faqJsonLd`, `breadcrumbJsonLd`.
- Produces:
  - dictionary `servicePages[service]`:

    ```ts
    { metaTitle: string; metaDescription: string; crumb: string; h1: string; answer: string
      sections: { h2: string; p: string; li?: string[] }[]   // 3–5
      steps: { h3: string; p: string }[]                     // 4
      faq: { q: string; a: string }[]                        // 5–8
      formTitle: string; formIntro: string; plan: string }   // plan = the homepage plan h3 it maps to
    ```

  - `serviceJsonLd({ locale, service, name, description, offerName }): object`. It returns a schema.org `Service` with:
    - `provider: { '@id': <url>/#org }`;
    - `areaServed: 'TH'`;
    - `url`;
    - `offers: { '@type': 'Offer', name: offerName, url: <localized /pricing>, availability: 'https://schema.org/InStock' }`, with **no `price`** (spec §6).
  - Plan mapping:

    | Service | Plan |
    |---|---|
    | web-design | Website |
    | seo | Growth — SEO + AEO |
    | aeo | Growth — SEO + AEO |

- [ ] **Step 1: Write failing tests**
  - **Unit, `seo.test.tsx`:** `serviceJsonLd` has `@type` `Service`, an `offers.url` ending in `/pricing` (th) and `/en/pricing` (en), and no `price` key anywhere.
  - **Unit, `dictionaries.test.ts`:** for each service:
    - the English `answer` has 40–60 words;
    - the Thai `answer` has 100–300 characters;
    - `faq.length` is between 5 and 8;
    - `sections` has 3–5 entries;
    - the keyword table (Global Constraints) holds for `metaTitle` and `h1` in both locales.
  - **e2e, `services.spec.ts`:**
    - each of the 6 URLs returns 200;
    - the first paragraph after `h1` equals `answer`;
    - JSON-LD includes `Service`, `FAQPage` (with the same number of questions as the visible `details`) and `BreadcrumbList`;
    - `form` contains the full fields (name, email, phone, company, service, consent);
    - `/services/ppc` and `/en/services/xyz` return 404;
    - `request.get('/th/services/seo', { maxRedirects: 0 })` returns 301 to `/services/seo`.
  - **`pages.spec.ts`:** append the three service paths.

- [ ] **Step 2: RED**

  Run: `npm test -- seo dictionaries && npx playwright test services --project desktop`
  Expected: `serviceJsonLd` and `servicePages` are missing; the URLs return 404.

- [ ] **Step 3: Implement**
  - **The page:**
    - `generateStaticParams` returns `SERVICES`;
    - `export const dynamicParams = false` (this segment only);
    - `generateMetadata` uses `metaTitle` and `metaDescription`.
  - **Layout order:**
    1. `PageHero`, with crumbs Home → `crumb`, `h1`, and `answer` as the first `<p>`;
    2. the sections;
    3. `Steps`;
    4. a link to `/pricing` naming `plan`;
    5. `FaqList`;
    6. `formTitle`, `formIntro` and `<LeadForm variant="full">`, with the service preselected through `defaults.service`. Add the `service?: string` default to `LeadForm` and set it as the select's `defaultValue`.
  - **The AEO page** also links to the article `/blog/aeo-คืออะไร`. **The SEO page** links to `/blog/seo-คืออะไร`.
  - **Copy:** write all three pages in both languages under the Global Constraints. The AEO page can draw on `docs/research/2026-12-11-how-ai-recommends-businesses.md`.

- [ ] **Step 4: GREEN**

  Run: `npm test && npx playwright test services pages lead-forms`
  Expected: all pass.

- [ ] **Step 5: Commit** `feat: service pages for web design, SEO and AEO`

---

### Task 3: Pricing, about, contact, work, privacy, and the no-JS lead form

**Files:**
- Create: the `page.tsx` files under `src/app/(frontend)/[locale]/` for `pricing`, `about`, `contact`, `work` and `privacy`.
- Modify:
  - `src/components/leads/LeadForm.tsx`;
  - `src/app/(frontend)/actions/submitLead.ts` (`submitLeadNoJs`);
  - `th.json`, `en.json` (`pages.pricing|about|contact|work|privacy`);
  - `tests/e2e/pages.spec.ts`.
- Test:
  - `tests/e2e/pages-content.spec.ts`;
  - `tests/e2e/lead-forms.spec.ts`.

**Interfaces:**
- Consumes: Task 1 parts, `Plans` (homepage component), `listCaseStudies(locale)` (Plan 2), `siteConfig.contacts`.
- Produces:
  - `submitLeadNoJs(formData: FormData): Promise<never>`, a server action that:
    - runs the same validation and `createLead` path as `submitLead`;
    - then `redirect`s (303) to `localizePath('/contact', locale) + '?sent=1'`;
    - on any error, redirects to `?error=<formError|fields>&website=<website>`.
  - On `/contact`:
    - `?sent=1` renders the `form.successTitle` and `form.successBody` panel in place of the form;
    - `?error=…` renders `form.errors.server` or a generic field message above the form.
  - Dictionary shapes:
    - `pages.pricing`: `{ metaTitle, metaDescription, crumb, h1, intro, faq[] }`;
    - `pages.about`: `{ metaTitle, metaDescription, crumb, h1, intro, sections[] }`;
    - `pages.contact`: `{ metaTitle, metaDescription, crumb, h1, intro, channelsTitle, formTitle, fieldsError }`;
    - `pages.work`: `{ metaTitle, metaDescription, crumb, h1, intro, empty }`;
    - `pages.privacy`: `{ metaTitle, metaDescription, crumb, h1, updated, sections: { h2; p; li? }[] }`.

- [ ] **Step 1: Write failing tests**
  - **`pages-content.spec.ts`:**
    - **`/pricing`:** shows the 3 homepage plan cards, and no `฿` or digit followed by "บาท" anywhere.
    - **`/contact`:**
      - shows LINE, phone and email from `siteConfig`;
      - a full `form` is present;
      - `/contact?website=example.com` prefills the website field.
    - **`/contact?website=` + `encodeURIComponent('"><script>window.x=1</script>' + 'a'.repeat(5000))`:**
      - `window.x` is undefined;
      - the field value is at most 300 characters;
      - there is no `script` element inside `main`.
    - **`/work`:** a placeholder case study seeded through REST (admin helper, `isPlaceholder: true`) is absent. With no real case studies, the `empty` text and the homepage `Work` cards show.
    - **`/privacy` and `/en/privacy`:** mention GA4 ("Google Analytics") and link to `https://tools.google.com/dlpage/gaoptout`.
  - **`lead-forms.spec.ts`:** a new `test.describe` with `javaScriptEnabled: false`:
    - on `/contact`, fill the fields, wait 3.1 s, submit → the URL ends in `?sent=1`, the success title shows, and `leadsByEmail` has length 1;
    - on `/services/seo`, the same flow stores one lead with `sourcePath` `/services/seo`;
    - on the homepage, step 1 with `example.com` lands on `/contact?website=example.com` with the field prefilled.
  - **`pages.spec.ts`:** append `/pricing`, `/about`, `/contact`, `/work`, `/privacy`.

- [ ] **Step 2: RED**

  Run: `npx playwright test pages-content lead-forms pages --project desktop`
  Expected: the routes return 404, and the no-JS submit does nothing (React-only handler).

- [ ] **Step 3: Implement**
  - **`LeadForm` no-JS fallback:**
    - track `hydrated` (false until `useEffect` runs);
    - `<form action={hydrated ? formAction : submitLeadNoJs}>`;
    - the hidden fields `sourcePath` and `startedAt` must have server-rendered values, so the no-JS post passes validation. `startedAt` comes from the render time on the server; `sourcePath` from a new prop that the page passes.
  - **`/contact`:**
    - reads `searchParams.website`, trims it and slices it to 300 characters, and passes it as `defaults.website`, rendered as an input value only;
    - the route renders on request (it reads searchParams).
  - **`/pricing`:** `PageHero`, `<Plans>`, then `FaqList`.
  - **`/about`:** what Koon10 does and how it works, using the homepage's `how` steps. There is no team, no founding year and no numbers.
  - **`/work`:**
    - one card per `listCaseStudies(locale)` item, linking to `/work/[slug]`;
    - with none, show `empty` plus the homepage `<Work>` section.
  - **`/privacy`:** a PDPA draft in both languages covering:
    - what is collected: the lead fields, a hashed IP and GA4 cookies;
    - the purpose;
    - legal basis: consent;
    - retention: **24 months, marked for the owner's review**;
    - the visitor's rights and how to contact Koon10 (`siteConfig.contacts.email`);
    - GA4 opt-out (link above);
    - `updated` 2026-12-17.

    Record the 24-month figure as a ruling.

- [ ] **Step 4: GREEN**

  Run: `npm test && npx playwright test pages-content lead-forms pages chrome`
  Expected: all pass.

- [ ] **Step 5: Commit** `feat: pricing, about, contact, work and privacy pages; lead form works without JS`

---

### Task 4: Final look for the blog, posts and case studies

**Files:**
- Modify:
  - `src/app/(frontend)/[locale]/blog/page.tsx`, `blog/[slug]/page.tsx`, `work/[slug]/page.tsx`;
  - `src/components/content/content.tsx`.
- Test: `tests/e2e/blog.spec.ts`.

**Interfaces:**
- Consumes: Task 1 `PageHero` and `FaqList`.
- Produces: no new names. `content.tsx`'s `Breadcrumbs` and `Faq` are replaced by the Task 1 parts and deleted.

- [ ] **Step 1: Write the failing test** In `blog.spec.ts`:
  - the blog index shows each post as a card with its cover image (when set), date and excerpt, inside `main ul > li`;
  - the post's `Cta` links to `/contact`, not `/#audit`;
  - every existing assertion still holds.
- [ ] **Step 2: RED**

  Run: `npx playwright test blog --project desktop`
  Expected: the card/list structure is missing, and `Cta` links to `/#audit`.

- [ ] **Step 3: Implement**
  - Restyle the three pages to the Task 1 parts: same hero, breadcrumbs, FAQ and CTA band as the service pages.
  - `Cta` points to `localizePath('/contact', locale)`.
  - Delete the replaced helpers.

- [ ] **Step 4: GREEN**

  Run: `npx playwright test blog seo pages`
  Expected: all pass.

- [ ] **Step 5: Commit** `feat: blog and case-study pages match the new page design`

---

### Task 5: ★ Owner review of the new pages (execution pauses here)

**Files:**
- Create:
  - `docs/review/plan-3/*.png`;
  - `docs/review/plan-3/copy.md`.

- [ ] **Step 1: Screenshots**
  - Pages: each new page in Thai at 390 and 1440 px (full page). That is the 3 services, pricing, about, contact, work, privacy and the blog index.
  - Also: `/en/services/aeo` and `/en/contact` at 1440.
  - Command: `PLAYWRIGHT_BASE_URL=http://localhost:3000 node scripts/review-shots.mjs`. Write this small script, with the list of paths taken from `STATIC_PATHS`.
- [ ] **Step 2: Write `copy.md`:** every new page's TH and EN copy side by side, so the owner can read it without the site. At the top, list the owner questions:
  - Does Koon10 offer WordPress builds? If yes, the web-design page can target "รับทำเว็บไซต์ wordpress" (spec §3).
  - Is 24-month lead retention right for the privacy page?
  - Is removing the footer "terms" link OK, or should a terms page be added?
- [ ] **Step 3: Send the files to the owner and STOP.** This is a spec-mandated owner checkpoint (build order ★). Resume at Task 6 only after the owner replies. Apply any requested copy or layout changes first, as their own commit with the page tests green.

---

### Task 6: Plan 2 deferred minors

**Files:**
- Modify:
  - `src/collections/Leads.ts`, `src/lib/leads.ts`, `submitLead.ts`, `LeadForm.tsx`;
  - `src/collections/Media.ts`, `src/collections/Users.ts`;
  - `src/seo/jsonld.ts`;
  - `blog/[slug]/page.tsx`, `work/[slug]/page.tsx`;
  - the foundations migration file in `src/migrations/`;
  - `Caddyfile`;
  - `tests/e2e/helpers/admin.ts`;
  - a new migration for `submissionId`.
- Test:
  - `tests/unit/leads.test.ts`, `tests/unit/seo.test.tsx`;
  - `tests/int/leads.int.test.ts`, `tests/int/content.int.test.ts`, `tests/int/foundations.int.test.ts`;
  - `tests/e2e/blog.spec.ts`.

**Interfaces:**
- Produces:
  - a Leads field `submissionId` (text, unique, indexed, admin read-only);
  - `leadSchema` gains `submissionId: z.string().uuid()`;
  - `createLead(...)` returns `{ ok: true }` without inserting when a lead with that `submissionId` exists;
  - `SLUG_RE`, exported from the module where the Posts slug validation already lives.

Each item below is one RED→GREEN pair, in one commit per item or grouped by file.

- [ ] **1. Replayed submit:** int test: two `createLead` calls with the same `submissionId` leave 1 row and both return ok.
  - `LeadForm` renders `submissionId`: `crypto.randomUUID()` on the server for the first render (so it also works without JS), and a new one after each successful submit.
  - The burst-over-limit part stays as it is. Record a ruling: honeypot and fill time still apply; cost is a few extra rows in a parallel burst.
- [ ] **2. Empty `startedAt`:** unit test: `leadSchema` rejects `startedAt: ''` and `'0'`. `submitLead` treats it like the honeypot: it reports success and stores nothing.
- [ ] **3. Arbitrary slugs:** e2e: `/blog/<200 random chars>` returns 404, and `getPost` is not called. Verify through an int test that spies on `_getPost`, or through `unstable_cache` key growth; choose one and record it. The fix is `if (!SLUG_RE.test(decodeSlug(slug))) notFound()` before the lookup, in both `[slug]` pages.
- [ ] **4. Media edits:** int test: updating a Media `alt` calls `revalidateTag('posts')` and `revalidateTag('case-studies')`. Mock `next/cache` the way the existing content hooks test does. Add `afterChange` and `afterDelete` hooks to Media.
- [ ] **5. Article author:** unit test: `articleJsonLd` with `author: 'Somchai'` gives `{ '@type': 'Person', name: 'Somchai' }`. With no author it gives `{ '@id': <url>/#org }`.
- [ ] **6. Last admin:** int test:
  - demoting or deleting the only admin throws, and the user is unchanged;
  - with two admins, demoting one works.

  Implement with Users `beforeChange` / `beforeDelete` hooks that count other admins.
- [ ] **7. Foundations down-migration:** int test: calling its `down` throws `Error` whose message contains "irreversible". Make it throw before any change; restoring is done from a backup (README).
- [ ] **8. e2e login lock:** read the cached login state inside the lock, and take over a stale lock only when its mtime is older than 60 s. Check: the full e2e suite passes twice in a row.
- [ ] **9. Media cache:** in `Caddyfile`, `/api/media/file/*` gets `Cache-Control: public, max-age=86400`. `/_next/static/*` stays immutable. Check: `caddy validate`, then on the stack (Task 7) `curl -skI https://localhost/api/media/file/<a file>` shows `max-age=86400` and no `immutable`.
- [ ] **Run:** `npm test && npm run test:int && npx playwright test`
  Expected: all pass.
- [ ] **Commit(s):** `fix: Plan 2 deferred minors (...)`

---

### Task 7: Production stack checks (spec §17)

**Files:**
- Modify:
  - `README.md` (new pages, `--publish`, irreversible down-migration);
  - the Notion task statuses.

- [ ] **Step 1: Rebuild and migrate.** Take a backup first with `scripts/backup.sh`. Then run `docker compose --env-file .env.prod up -d --build`.
  Expected: the `submissionId` migration applies, and `https://localhost/` returns 200.
- [ ] **Step 2: Full e2e on the stack.**
  Run: `PLAYWRIGHT_BASE_URL=https://localhost npx playwright test`
  Expected: all pass.
- [ ] **Step 3: Lighthouse.**
  Run: `npm run perf`
  Expected: `/`, `/en`, `/services/aeo` and the SEO post each score 95 or more with CLS under 0.05; homepage JS is ≤150 kB.
- [ ] **Step 4: Walk the §17 list.** Record each item, its result and its evidence in the ledger:
  - a lead sent from `/en/services/seo?utm_source=x&utm_medium=y&utm_campaign=z` appears in `/admin` with locale `en`, `sourcePath` `/en/services/seo` and the UTM values;
  - an anonymous `GET /api/leads` returns 403;
  - every page in `STATIC_PATHS` is in `/sitemap.xml` in both locales;
  - every image response is `image/webp`.

  **Rich Results:** Google's tool needs a public URL, so here the unit tests cover the required properties. Record a ruling that the owner runs the real Rich Results Test after deploy.
- [ ] **Step 5: Commit** `docs: README for the new pages; Plan 3 stack checks`
