# Koon10 website (Next.js + Payload + PostgreSQL): design

Date: 2026-12-16
Status: draft v2 (owner answers folded in), awaiting owner approval

## 1. Intent

Koon10 sells website design, SEO and AEO to Thai SMEs. The current homepage
(`site/index.html`, one static HTML file) is approved. It needs to become the real
production website.

The site has to be **the best possible example of Koon10's own service**:
- it ranks on Google;
- AI assistants (ChatGPT, Gemini, Perplexity) cite it;
- it is very fast on phones.

It also has to turn visitors into leads, and let the owner see and follow up those
leads in a back office with charts.

## 2. Decisions made with the owner

- **Framework:** Next.js (App Router).
- **CMS and database:** Payload CMS running inside the same Next.js app, on
  PostgreSQL.
  - We considered hand-building the back office. We rejected it: auth, a rich-text
    editor, media upload, localisation and drafts would all have to be written again.
  - Custom charts and pages are added inside Payload instead.
- **Two languages:**
  - Thai is the default, at `/`.
  - English is at `/en`.
  - Every page exists in both languages, linked with hreflang.
- **Leads:** form submissions are stored in our own database. They are not only sent
  on to LINE or email.
- **Admin dashboard** shows:
  - leads per week as a line chart;
  - leads by service of interest and by source page;
  - a list of recent leads not yet contacted.
- **Images:** all served as WebP.
- **Speed:** page speed is a hard requirement, not a nice-to-have.
- **Hosting:** a DigitalOcean VPS (Droplet). Not Vercel or Supabase.
- **Marketing numbers, plan cards and contact details are hard-coded.** The
  owner changes them by editing code and committing.
  - This covers the hero slider, the stats, the results cards, the plan cards
    and the contact details.
  - Launch with the current homepage content as it is.
  - There are no CMS fields for these.
- **New pages (design and copy):** the builder designs them to match the homepage
  and drafts the Thai and English copy. The pages are:
  - the three service pages;
  - pricing, about, contact, the work index and the blog layout;
  - privacy.

  The owner approves a prototype before the real build, the same way the homepage
  was approved.
- **Homepage audit form is two-step:**
  1. The visitor enters a URL. The approved look is unchanged.
  2. A short form opens with name, contact, service of interest and PDPA consent.
     Only step 2 creates a lead.

## 3. Goals

1. **Rank for the target keywords** (Semrush, Thailand database, 2026-12):

   | Keyword | Monthly searches | Difficulty (KD) | Landing page |
   |---|---|---|---|
   | seo คือ | 6,600 | 38 | `/blog/seo-คืออะไร` (article) |
   | รับทำ seo | 2,400 | 51 | `/services/seo` |
   | ทำ seo | 1,000 | 54 | `/services/seo` |
   | รับทำ seo ติดหน้าแรก | 590 | 45 | `/services/seo` |
   | บริษัททำ seo | 260 | 20 | `/services/seo` |
   | **aeo** | 1,000 | **24** | `/services/aeo`, plus the article "AEO คืออะไร" |
   | ai seo | 590 | **18** | `/services/aeo` |
   | รับทำ seo รายเดือน | 210 | 33 | `/pricing` |
   | seo agency/company bangkok (4 variants) | 720 each | 26–33 | `/en`, `/en/services/seo` |
   | seo agency thailand, seo services thailand | 210–260 | 21–35 | `/en/services/seo` |
   | รับทำเว็บไซต์ wordpress | 2,400 | 65 | `/services/web-design` (secondary target; hard) |

   AEO is the biggest opportunity: real demand, low difficulty, almost no Thai
   competition, and it is Koon10's point of difference.
2. **Be citable by AI answer engines:**
   - clear question-and-answer content;
   - FAQ and Service structured data;
   - consistent facts about the business;
   - AI crawlers allowed.
3. **Be fast:**
   - Lighthouse mobile score of 95 or more on every public page;
   - LCP under 2.0 s, CLS under 0.05 and INP under 200 ms on a mid-range phone over
     4G.
4. **Capture leads:**
   - the free-audit form on every service page and on `/contact`;
   - leads stored with their source page and UTM parameters.
5. **Let the owner run it:**
   - write bilingual blog posts and case studies;
   - triage leads in `/admin`.

   Contact details, numbers and plans are edited in code (see §2).

## 4. Non-goals (v1)

- Industry landing pages ("รับทำเว็บไซต์คลินิก / ร้านอาหาร / โรงแรม"). These are
  phase 2, once the core pages rank. The data model must not block them.
- A Google Search Console or GA4 dashboard inside the admin. This is phase 2.
- Deploying to DigitalOcean (owner will do it as a later task).
- Automatic machine translation. Both languages are written by people.
- A client portal, e-commerce or online payments.
- A full blog content programme. v1 ships with the blog system and 2 seed articles
  per language ("SEO คืออะไร" and "AEO คืออะไร").

## 5. Anti-goals (failure even if it "works")

- Slower than the current static HTML page, or any layout shift on load.
- Redirecting visitors by browser language. This hurts Thai SEO: Googlebot crawls
  from the US. Language changes only through links and a switcher.
- The homepage visibly differing from the approved `site/index.html` design,
  including:
  - the mobile GSAP stacked cards;
  - the floating contact button;
  - the mobile nav that hides on scroll.
- Lead data readable by anyone who is not a logged-in admin.
- Inventing new figures, prices or testimonials beyond what the approved homepage
  already shows. The owner accepted shipping the current homepage content and
  will replace it in code.

## 6. Constraints

- **Placeholders still to be supplied by the owner:**
  - LINE ID, phone, email;
  - social links;
  - real result numbers.

  These are all hard-coded. Put them in one file, `src/site.config.ts`: contacts,
  socials and organisation facts used in JSON-LD. Marketing numbers stay next to
  the sections that show them. The owner edits them and commits.
- **Plans:** the current homepage plans show no prices ("ขอใบเสนอราคา"). `/pricing`
  reuses the same plan cards, hard-coded.
  - No prices are invented.
  - The `Offer` JSON-LD has no price until real prices exist.
- **PDPA (Thai privacy law):**
  - the lead form needs a consent checkbox and a link to `/privacy`;
  - a privacy page is required in both languages.
- **Fonts:** Noto Sans Thai, self-hosted through `next/font`. No requests to
  Google Fonts at runtime.
- **GSAP 3.15** is already vendored. Load it only where it is used: the mobile
  services section.
- **Version control:** the project folder is not a git repository yet. Setting one
  up is part of the build.

## 7. Approaches considered

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | Next.js static pages, content in MDX files | Fastest and simplest, but editing content needs a developer | Rejected: owner wants a back office and stored leads |
| B | Next.js + external headless CMS (Sanity) | Good editor, but content lives in a third-party service, extra cost, leads still need a separate store | Rejected |
| C | **Next.js + Payload CMS + PostgreSQL** | One codebase, our own data, admin UI, localisation and media built in; supports custom dashboard widgets and admin views. About 1–2 days more than A, plus a database to maintain | **Chosen** |

Hosting was revised from Vercel + Supabase to one DigitalOcean VPS at the owner's request (see §8).
| D | Hand-built back office on PostgreSQL | Full control, but weeks of rebuilding auth, editor, media and i18n | Rejected; custom charts go inside Payload instead |

## 8. Architecture

### Hosting (owner chose a DigitalOcean VPS; details are the builder's call)

- **Droplet:**
  - region Singapore (SGP1), Ubuntu LTS;
  - at least 2 GB RAM. `next build` with Payload needs it; alternatively build in
    CI and ship the image.
- **Docker Compose with three services:**
  - **`app`:** Next.js + Payload, built with `output: 'standalone'`. `sharp` is
    included for `next/image`.
  - **`db`:** PostgreSQL 16, with a named volume and no public port.
  - **`caddy`:** reverse proxy. It provides automatic HTTPS (Let's Encrypt), HTTP/2
    and HTTP/3, compression, and long-cache headers for `/_next/static` and
    `/media`.
- **Media:** Payload uploads are stored on a persistent Docker volume on the Droplet
  (`/media`). No S3 is needed.
- **Image optimisation:** `next/image` runs on the server. Its cache is on a volume
  so it survives restarts.
- **Backups:**
  - a nightly `pg_dump`, plus a tar of the media volume, kept for 7 days on the box;
  - copied off the box to DigitalOcean Spaces or another location the owner
    chooses;
  - DigitalOcean weekly Droplet backups turned on.
- **Deploy:**
  - a GitHub Actions workflow builds the image and pushes it to a registry, then
    connects over SSH and runs `docker compose pull && up -d`. Payload migrations
    run on start.
  - Alternatively, `git pull` and build on the box. Builder's choice; document the
    one picked.
- **Security:**
  - firewall (only 22, 80, 443);
  - SSH keys only;
  - unattended security upgrades;
  - `/admin` behind Payload auth. Optionally add basic auth or an IP allowlist at
    Caddy.
- **Scope of this build:** the owner moved deployment to a later, separate task.
  - This build ends with the full stack running locally through
    `docker compose up`, with the production Dockerfile, Caddyfile and backup
    script written and tested locally.
  - Creating the Droplet, staging, DNS and launch are done later, directly on
    DigitalOcean.

### App layout

```
app/
  (frontend)/
    [locale]/            th | en; th is served without a prefix (see Routing)
      page.tsx           homepage
      services/[service] web-design | seo | aeo
      work/              case-study index
      work/[slug]
      pricing/
      about/
      contact/
      blog/
      blog/[slug]
      privacy/
    sitemap.ts, robots.ts
  (payload)/admin/...    Payload admin, generated
payload.config.ts
```

### Routing and i18n

- **Routes:** `middleware.ts` rewrites any path that does not start with `/en` to
  `/th/...` internally. The public Thai URLs therefore have no prefix:
  - `/services/seo` is the Thai page;
  - `/en/services/seo` is the English page.
- **Redirect:** `/th/...` 301-redirects to the unprefixed URL, so there is never a
  duplicate.
- **Slugs:** both languages use the same ASCII slug, which keeps hreflang pairing
  trivial. *Builder's call:* blog slugs may be Thai in the Thai locale if SEO
  research favours it. Default is ASCII.
- **Interface strings** (nav, buttons, form labels): plain JSON dictionaries
  `dictionaries/th.json` and `dictionaries/en.json`. No i18n library.
- **CMS content:** Payload `localization: { locales: ['th','en'], defaultLocale:
  'th', fallback: false }`. If the English version is missing, the page is not
  published in English. It never shows Thai text under `/en`.

### Rendering and freshness

- **Static by default:** every public page is pre-rendered at build time
  (`generateStaticParams`).
- **Updates:** Payload `afterChange` and `afterDelete` hooks on Posts and
  CaseStudies call `revalidatePath` / `revalidateTag`. A change in the admin
  then shows up within seconds, with no database query on page views.

## 9. Content model (Payload)

**Collections**

- **Users:** admin auth. Roles are `admin` and `editor`. Editors cannot read Leads.
- **Media:** uploads restricted to image files.
  - Payload `imageSizes` generate WebP renditions at 480, 960, 1440 and 1920 px
    wide.
  - The original is converted to WebP: `formatOptions: { format: 'webp', quality:
    80 }`.
  - Files are stored on the media volume.
  - Alt text is required and localised.
- **Posts** (localised):
  - fields: title, slug, excerpt, cover (Media), body (Lexical rich text), author,
    publishedAt, updatedAt, category, tags;
  - `faq[]` (question / answer), rendered as FAQPage JSON-LD;
  - `seo` group: meta title, meta description, OG image;
  - drafts enabled.
- **CaseStudies** (localised):
  - fields: client name, industry, services[], challenge, approach, results[]
    (label + value + period), cover, gallery, testimonial, seo group.
  - Results must be real. There is an `isPlaceholder` checkbox that hides the case
    study from production.
- **Leads** (not localised, admin-only access):
  - contact fields: name, company, website, email, phone, lineId;
  - context fields: service interest (web-design | seo | aeo | bundle | unsure),
    message, locale, sourcePath, utm_source / medium / campaign, consent (true) with
    its timestamp;
  - workflow fields: status (`new` | `contacted` | `won` | `lost`), notes,
    createdAt.

**Globals:** none in v1. Contacts, organisation facts and plans live in
`src/site.config.ts` and the section components (see §6).

**Marketing page copy** (homepage, service pages, about) lives in code plus the
dictionaries. It is not built from CMS blocks: these pages are bespoke designs and
change rarely. *Builder's call:* move individual sections into Payload globals if
the owner asks to edit them.

## 10. SEO and AEO requirements

**Every public page**

- `generateMetadata` provides:
  - a unique title and description;
  - a canonical URL;
  - `alternates.languages` with `th`, `en` and `x-default` (x-default points to Thai);
  - Open Graph and Twitter tags with a 1200×630 image.
- One `<h1>` and a logical heading order. Semantic landmarks: `header`, `nav`,
  `main`, `footer`.

**`sitemap.ts`**

- Lists every page in both languages, with hreflang alternates.
- Includes `lastModified` from the CMS.
- Excludes drafts and placeholder case studies.

**`robots.ts`**

- Allows everything except `/admin` and `/api`.
- Explicitly allows GPTBot, OAI-SearchBot, PerplexityBot, Google-Extended and
  ClaudeBot.
- Points to the sitemap.

**JSON-LD, rendered on the server in the page**

| Schema type | Where |
|---|---|
| `Organization` + `ProfessionalService` | Every page; data from `site.config.ts` |
| `WebSite` | Homepage |
| `Service`, plus `Offer` from Pricing | Each service page |
| `BreadcrumbList` | Every page except the homepage |
| `Article` | Blog posts, with author and dates |
| `FAQPage` | Homepage FAQ, service pages, posts that have FAQ |

**AEO content pattern**

- Every service page opens with a 40–60 word direct answer to "what is X / what does
  Koon10 do". The answer must be quotable on its own.
- Each service page has an FAQ block of 5–8 questions.

**Also**

- `/llms.txt`, a short markdown summary of services and key pages. Cheap to add and
  harmless.
- 404 pages and the language switcher keep the visitor on the equivalent page.
- No duplicate content between languages; English is a real translation.

## 11. Performance requirements

- **Images:**
  - all through `next/image` with `formats: ['image/webp']`;
  - explicit `width` / `height` or `fill` with `sizes`;
  - only the hero (LCP) image has `priority`; everything else is lazy.
  - The existing `site/img/*.webp` files are imported as static assets.
- **CSS:** the existing CSS is ported as a global stylesheet plus CSS Modules where
  it splits naturally. No CSS framework is added. Critical CSS is inlined by Next.
- **JavaScript:**
  - pages are Server Components by default;
  - interactive pieces are small Client Components, ported from the existing
    vanilla JS:
    - the hero slider;
    - the service tabs;
    - the AEO chat demo toggle;
    - the results marquee;
    - the FAQ (native `<details>`, no JS);
    - the floating contact button (native `<details>` plus a few lines of JS);
    - the hide-on-scroll mobile nav;
    - the mobile GSAP stacked cards.
  - GSAP is loaded with dynamic `import()` only when the viewport is 900 px or less
    and the services section is near the viewport.
  - First-load JS budget: 150 kB or less, gzipped, on the homepage (scripts in the initial HTML; lazily-imported chunks such as mobile-only GSAP excluded). Owner decision 2026-12-16: React 19 + Next 16 runtime alone is ~125 kB.
- **Fonts:** `next/font/local` (or `next/font/google`, which self-hosts) for Noto Sans
  Thai. Load only the weights in use, with `display: swap` and an adjusted
  fallback, so there is no CLS.
- **Analytics: GA4, with no cookie banner.** This is the owner's decision: collect
  as much data as possible in the early months. The PDPA risk is accepted by the
  owner.
  - Loaded with `@next/third-parties` `GoogleAnalytics`, after hydration, so it
    does not block rendering.
  - Events: `generate_lead` (step 2 submit, with `service` and `locale`),
    `audit_url_submit` (homepage step 1), `contact_click` (LINE / phone / email in
    the floating button).
  - The measurement ID goes in an env variable. Without it, nothing loads.
  - `/privacy` must state that GA4 analytics cookies are used and how to opt out.
  - Keep the GA wiring in one component, so a consent banner (Consent Mode v2) can
    be added later without touching pages.
  - No other third-party scripts on public pages.
- **Check:** Lighthouse CI (or a script) runs against the homepage, one service page
  and one blog post on mobile. It fails below 95.

## 12. Lead capture

**Homepage (hero and final call to action), two-step**

- Step 1 is the approved URL field and the "ขอ Audit ฟรี" button, with no visual
  change.
- Submitting it opens step 2 in place: a short form with the URL prefilled.
  - On desktop it opens inline.
  - On mobile it is a bottom sheet.
  - It uses the same fields as below, minus company.
- Only step 2 creates a lead. Nothing is stored from step 1 alone.

**Full form (service pages, `/contact`)**

- Fields: name\*, email or phone\* (at least one), LINE ID, company, website URL,
  service interest\*, message, PDPA consent\*. (\* = required)
- Hidden fields: locale, sourcePath, UTM values (read from the URL on first visit and
  kept in sessionStorage).

**Submission**

- A Next.js Server Action validates the input with zod and writes to Leads through
  the Payload Local API.
- The visitor sees a success state in place. Without JS the form still posts.

**Spam protection**

- A honeypot field.
- A minimum fill time (more than 3 s).
- Simple rate limiting per IP: at most 5 submissions per hour, with the counter
  stored in Postgres. No third-party CAPTCHA in v1.

**Notification**

- The builder adds an email notification hook only if the owner supplies the
  address and a mail provider.
- Otherwise the admin dashboard is the source of truth.

**Security**

- Leads `read`, `update` and `delete` require role `admin`.
- `create` is allowed only from the server action (Local API with
  `overrideAccess`), never from the public REST or GraphQL API.

## 13. Admin dashboard

These are custom React components registered in `admin.components` /
`admin.dashboard`. The charts use a small chart library (Recharts or similar,
builder's choice). Data comes from Payload Local API queries or SQL aggregates on
the server.

| Widget | Content |
|---|---|
| Leads per week | Line chart of the last 12 weeks; filter by locale |
| Leads by service | Bar or donut chart of service interest, last 90 days |
| Top source pages | Table of sourcePath by count, last 90 days |
| Waiting for follow-up | Leads with `status = new`, oldest first, linking to the lead |

Phase 2: a custom view `/admin/search` with Google Search Console clicks and
positions.

## 14. Migration of the existing homepage

- `site/index.html` is the visual source of truth.
  - The port must match it at 390 px and 1440 px widths.
  - Check with a screenshot comparison.
- Existing behaviour to preserve:
  - the hero slider;
  - the mobile services cards (GSAP ScrollTrigger pin and scrub);
  - desktop scroll-driven service tabs;
  - the results marquee;
  - the floating contact button (LINE / phone / email);
  - the mobile nav that hides on scroll down and shows on scroll up.
- `docs/2026-12-15-animation-notes.md` and `docs/2026-12-15-brand-color-design.md`
  record past decisions. The builder must read them before porting animations or
  colours.
- The English homepage copy is a new translation. The builder drafts it; the owner
  reviews it before launch.

## 15. Content needed before launch (owner)

- Real LINE ID, phone, email, social links. Edit `src/site.config.ts`.
- Real result numbers, case studies and prices. These are optional for launch:
  the owner accepted the current homepage content and will update it in code.
- Approval of the prototypes for the new pages, and review of all English copy.
- Privacy policy text. The builder drafts one from a standard PDPA template for
  review.
- A GA4 property and its measurement ID.
- Later (deploy task): the domain and DNS access, a DigitalOcean account, and a
  place to keep off-box backups.

## 16. Left to the builder

- Exact folder names, component split, CSS Module boundaries.
- Chart library choice.
- Deploy method (CI image vs build on the box) and Droplet size.
- How the rate limit is stored.
- Seed article wording. The owner reviews it.
- Whether `next/font/google` or `next/font/local` is used for Noto Sans Thai.
- Whether the homepage work and results sections are fed from CaseStudies later.
  v1 keeps them hard-coded.

## Build order (owner checkpoints marked ★)

1. Scaffold Next.js, Payload and Postgres with Docker Compose. Port the homepage to
   pixel match. Add i18n routing.
2. ★ Prototypes of the service, pricing, about, contact, work, blog and privacy
   pages, with draft TH and EN copy. The owner approves.
3. Build the approved pages, CMS collections, lead forms (including the two-step
   homepage form), the dashboard, and SEO and JSON-LD.
4. Run the performance and SEO checks from §17 against the local production build
   (`docker compose up`).
5. ★ Owner review locally.

Later, as a separate task: deploy to DigitalOcean, then staging, then domain and
launch.

## 17. Acceptance checklist

- [ ] All routes exist in both languages with correct canonical and hreflang (checked
      via `sitemap.xml` and page source).
- [ ] Rich Results Test passes for Organization, Service, FAQPage, Article,
      BreadcrumbList.
- [ ] Lighthouse mobile 95 or more on the homepage, `/services/aeo` and one blog post.
      CLS under 0.05.
- [ ] Every image served is WebP; no image request without explicit dimensions.
- [ ] A lead submitted from `/en/services/seo` appears in the admin with locale `en`,
      sourcePath and UTM values. It is not readable through the public API.
- [ ] Dashboard widgets show correct counts on seeded data.
- [ ] Editing a post in the admin updates the live page without a redeploy.
- [ ] The homepage matches `site/index.html` at 390 px and 1440 px, including all
      listed animations.
- [ ] `docker compose up` brings up app, db and caddy locally from a clean
      checkout. The backup script produces a dump that restores.
- [ ] GA4 loads on every public page when the env ID is set, and not at all
      without it. `generate_lead` fires once per step-2 submit.
- [ ] Homepage two-step form: step 1 looks unchanged; a lead exists only after
      step 2.
