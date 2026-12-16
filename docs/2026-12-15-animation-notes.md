# Koon10 — animation notes

Reference: wix.com homepage, analysed 2026-12-15 (desktop 1440px + iPhone 13).

## What Wix does
- ~86 animations running on desktop, ~49 on mobile. Almost all use `transform` / `opacity` (GPU-cheap).
- Scroll-linked motion uses native CSS scroll/view timelines, no GSAP. Entrances use CSS keyframes (`fadeIn`, `slideIn`, `revealIn`).
- Section by section:
  - **Hero:** text shows instantly. The mockup fades in at ~1.5s. The project carousel auto-advances and the background glow re-tints to match each project.
  - **Online creation:** a scripted "AI builds the site" demo inside the editor mockup.
  - **Solutions:** clip-path reveal + fade + ~50px rise. List items stagger in.
  - **Templates (desktop):** cards fan out in 3D (`matrix3d`) as you scroll. Mobile drops the 3D.
  - **Radical customization:**
    - Desktop pins the section for ~2.5 screens and scrolls the cards horizontally.
    - Mobile uses 4 sticky cards that stack.
  - **Meet Aria:** rotating words in the headline and floating prompt chips (infinite loops).
  - **"A better way…":** progress bars (`scaleX`) auto-cycle through the tabs.
  - **"Good company":** a scattered photo/video collage scales 0.6→0.74 with parallax.
  - **FAQ (desktop):** the title is sticky.
- Mobile runs about half the motion, but still loads 18 videos and 7 canvases.
- Reduced motion is only partly respected: scroll and entrance motion is disabled, but the infinite loops (rotating words, marquee, moving gradient) keep running.

## What Koon10 uses (implemented in `site/index.html`)
| Effect | Where | How |
|---|---|---|
| Fade + rise 24px, 0.1s stagger | section heads, service rows, timeline steps, case cards, pricing, AEO band, FAQ, final CTA, stats | `IntersectionObserver` adds `.in`; CSS transition 0.6s |
| Count-up 0 → value (1.2s, ease-out) | case-study numbers (green), stats strip | rAF; keeps prefix/suffix and decimals (`+248%`, `2.4×`) |
| Timeline line draws in | How it works dashed connectors | `scaleX` on desktop / `scaleY` on mobile, after the step reveals |
| Project carousel | hero (already existed) | auto-advance every 5s, pauses on hover |

Rules:
- Everything is gated: JS adds `.motion` to `<html>` only when `prefers-reduced-motion` is not set. Without JS or with reduced motion, content is fully visible and static.
- The carousel autoplay also stops under reduced motion.
- Only `transform` / `opacity` are animated. No video, no canvas.

## Deliberately not used
- Pinned horizontal scroll and 3D card fans: they make the page long and feel playful, not "trustworthy agency".
- Infinite loops (rotating words, moving gradients, marquees): they pull attention from the CTA.
- Heavy video: it contradicts our own Core Web Vitals pitch.

## Known behaviour
- Case-study cards stack vertically on mobile (no horizontal swipe — user preference).

## Hero aura (added after review)
- The hero background has a soft radial aura that cross-fades (1.2s) to a tint of the active project's colour whenever the carousel changes slide, like Wix.
- These tints come from the client sites, not Koon10's palette. Like the slider screenshots, they are the only pastel colours allowed on the page.
- Built with a registered CSS custom property (`@property --glow`) so the gradient colour can transition. Each slide sets `data-glow`. The transition is off under reduced motion.

## Round 2 tweaks (user feedback)
- Hero slider autoplay is now 3.5s (was 5s), and each slide moves in 0.55s (was 0.7s).
- The hero aura is stronger: it uses more saturated glow colours and has two side blobs plus a larger centre glow. The colour cross-fade is now 0.8s.
- New floating pill nav:
  - Links sit in a soft segmented track. The section in view gets a white pill, set by an IntersectionObserver.
  - The AEO link has a green dot.
  - The header gets a stronger shadow once the page is scrolled.
  - Mobile: the hamburger morphs into an X, the menu drops down as an overlay card, and tapping a link closes it.
- Mobile density pass:
  - The hero spacing is tuned (after "too cramped" feedback) so ~70% of the first project mockup peeks above the fold on a 390×660 viewport. It shows ~27% on 375×600 and the full card on 430×740. The form stays a single pill row.
  - Buttons, cards, headings and section padding are scaled down across every section. The mobile page is now 8.6k px tall (was 10k).
- Mobile menu redesign:
  - A light frosted backdrop (not a dark dim) sits behind the menu, so it does not clash with the white Safari status bar or the rounded phone corners. Tapping it closes the menu.
  - The menu is a drop-down card. Each link has a title and a one-line description, and AEO carries a "New" tag.
  - A full-width "Get a free audit" CTA sits at the bottom.
  - Open: the card unrolls downward (clip-path) while sliding and scaling in, 0.55s ease-in-out, with links fading in on a stagger. Close: it reverses (rolls back up) in 0.35s. Page scroll is locked while the menu is open.
  - Everything is CSS-only, using the checkbox hack plus `:has()`.

## What we do: redesigned as interactive service tabs (replaces the alternating rows and the mobile sticky cards)
- Desktop:
  - The left column lists the 3 services (01/02/03) as large rows. The active row expands to show its description, pill checklist and link.
  - The right column is a sticky image panel that crossfades and zooms between the service images.
  - A thin progress line above the active row fills over 6s and then auto-advances to the next service, like Wix's "Solutions" block.
  - The progress pauses on hover and while the section is off-screen.
- Mobile: the same markup becomes an accordion with the image inside the open item. There is no autoplay. After a collapse, the tapped item scrolls back into view.
- Reduced motion: no autoplay, and the progress line shows as full.
- Scroll-driven tabs (desktop):
  - The service block pins below the nav for about 1.5 screens of scroll. Each third of that scroll opens the next service, in both directions.
  - Autoplay and clicks still work, because scroll only switches when it crosses into a new third.
  - Mobile is scroll-driven too. It keeps the accordion design, which the user preferred over a segmented-tab version.
    - The whole accordion pins under the nav, and scrolling opens the next item.
    - Items expand and collapse inside the fixed-height sticky box, so the page never jumps.
    - Content is compacted to fit about 578px (iPhone 13 in Safari). On screens shorter than 620px (iPhone SE), the pills are hidden.

## Why AEO now: redesigned
- Left column:
  - Copy, then a "Google search: 10 blue links" vs "AI answer: 1 recommendation" pair (the green card marks "now").
  - CTA "Check your AI visibility →".
- Right column: a live AI-chat demo.
  - It plays once, when it is 35% in view: the question pops in, typing dots show, the answer appears, then the brand name gets a green highlighter sweep.
  - A "Without AEO / With Koon10" toggle swaps the answer and replays a short version. Without AEO lists competitors plus "Your business isn't mentioned."; With Koon10 names the client and its site is a source chip.
  - Under reduced motion or without JS, the chat is shown static with the answer for the current mode.
- A soft green glow sits in the band's top-right corner.

## What we do: section background (no images)
- The section is white, with one soft green radial glow (900px, 16% opacity) behind the service list on the left.
- It is pure CSS on `.svc-stick::before`, so it stays behind the list while the section is pinned. The user picked this (option C) over dark navy and a pastel gradient.
- Earlier tries the user rejected: an image per service row, and a dot grid with two glows.

## How it works: redesigned
- There are 4 step cards (Audit, Plan, Build, Grow) on `var(--soft)`. Each shows its number and timing at the top, then the title and text.
- Each card ends with a small "deliverable" drawn in pure CSS, with no images:
  - Audit: a score ring made with conic-gradient.
  - Plan: a 90-day gantt chart.
  - Build: a checklist.
  - Grow: a bar chart with "+38% leads / mo".
- A progress rail runs above the cards on desktop and down the left side on mobile. It has a green dot per step. The green fill grows across (or down) once, when the steps come into view (`.steps.filled`, IntersectionObserver at 30%).
- The Grow bars rise one by one after the card reveals. On hover a card lifts and turns white.
- Under reduced motion everything shows static: the rail is full and the bars are at full height.

## Mobile fixes, round 3
- The What we do image on mobile now uses `object-fit: contain` at 16:10 on the image's own background colour (#EBF1F6), so the mockup is never cropped. It still fits the pinned box at 390×664.
- Why AEO now on mobile is tightened:
  - h2 is 26px and the lead text 15px.
  - The compare cards are one per row, in a compact layout.
  - The chat uses smaller text, chips and input.
- How it works: the rail dots are solid green with a white ring. On mobile the deliverable box grows to fit its content.
- On mobile the pinned What we do content is vertically centred in the space below the nav (`align-items: safe center`). On short phones "safe" falls back to top alignment, so nothing is clipped.

## Results: redesigned (user reference: a "client results" proof wall)
- A summary line "CLIENT RESULTS · 120+ websites · 3.1× avg. organic growth" sits above a wall of cards. The figures reuse the hero stats.
- Each card has:
  - A dashboard-style metric strip. The first tile is blue (#3B78E7), the second red (#C5402F), the rest white, matching the user's reference. The section background is soft blue-grey (#F1F4F9), fading to white at the top and bottom edges (the user picked option B over white and navy).
  - A service tag with a green dot, and a "See the numbers →" link.
  - A headline result, and "client type · name hidden".
- The 5 cards are: SEO, Web design (hotel), AEO, Local SEO, PageSpeed. All the figures are illustrative placeholders.
- The wall auto-scrolls as a CSS marquee (45s on desktop, 35s on mobile). The cards are duplicated so the loop is seamless. It pauses on hover or focus, and its edges fade with a mask.
- There is no manual swiping, because the user disliked swipe-inside on mobile.
- Without `.motion` (reduced motion or no JS), the track wraps into a static grid and the duplicate cards are hidden.
- Spacing: #work has its own padding (120px top, 112px bottom; 64/56 on mobile) and more room under the heading. Pricing got its top padding back, because it no longer follows a white section.

## Plans: replaced Pricing, no prices shown
- The section is now `#plans`. The nav, mobile menu and footer links now say "Plans" (mobile subtitle: "Find where to start").
- Each card has:
  - A "Best for" box.
  - Timing chips; the first is green ("Live in 4–6 weeks", "First results in 90 days").
  - A checklist of what's included.
  - A "Get a quote →" CTA.
- Growth has a navy "Most popular" badge and border.
- Below the cards: "Fixed quote within 48 hours of your free audit · No lock-in contract · No hidden fees".

## Final CTA "Be the answer.": redesigned with an image
- It is a navy band with two columns. The left column has a "Free audit" kicker, the "Be the answer." heading, one line of copy, an inline audit form and three ✓ items (Report in 48 hours, SEO + AI visibility, No commitment).
- The right column is `img/final.webp`, made in Higgsfield (gpt_image_2_6, 4:3). It shows a phone with an AI assistant recommending "Northgate Advisory", plus floating search, #1 chart and "Cited by AI" cards on the same navy. Its left edge fades into the band with a mask. On mobile the image sits below the copy, with its top edge faded.
- A soft green glow sits in the bottom-left corner.
- The hero and final inputs now use `type="text" inputmode="url"`. Before, `type="url"` rejected "yourwebsite.com" when it had no https://.
- What we do (desktop): the image panel is centred vertically against the service list (`align-self: center`), so it no longer sits flush with the list's top.
- Final CTA (mobile): the grid uses `minmax(0, 1fr)`, so the form no longer pushes the band wider than the screen.
- What we do images: the grey baked background was stripped from web/seo/aeo.webp (scratchpad cut.py: flood-fill the bg from the edges and keep a soft navy alpha shadow). The panel lost its frame, shadow and radius. The image column is wider (1.3fr) and bleeds 40px to the right. Mobile images have no box either. The originals are in scratchpad/cut/orig-*.webp.

## Footer redesign
- The footer is a soft blue-grey slab (#F1F4F9, the same tone as Results) with 40px rounded top corners.
- Left side: logo, blurb, the "Get a free audit" button, and Email/LINE contacts. The contacts are placeholders: hello@koon10.com and @koon10.
- Right side: 3 link columns with small uppercase headers. Links now point to real anchors.
- The legal row has social links (placeholders).
- A giant faded "koon10" wordmark sits at the bottom, cut off by the slab's lower edge.
- Logo and footer wordmark now read "Koon10" with a capital K (user request).

## Thai version + Noto Sans Thai
- The whole site is in Thai, keeping English terms: SEO, AEO, Audit, Google, AI visibility, Content, Keyword, Case study and the like. `<html lang="th">`, title and meta description are translated too.
- Mockup UI labels stay in English to look like the real tools: the dashboard tiles (Clicks, Impressions…), "Search Console", "Audit report", plus the generated images.
- "Be the answer." stays in English as the tagline.
- The font changed from Manrope to Noto Sans Thai (variable 100–900; it includes Latin, so no second font is needed).
- Thai typography tweaks sit at the end of the CSS:
  - body line-height 1.7, h1 1.22, h2 1.3;
  - negative tracking removed;
  - `text-wrap: balance` on h1/h2/.rcard h3;
  - .final h2 is nowrap.
- Service tab 01 is now "ออกแบบเว็บไซต์" (short, so it fits one line).
- The English original is in scratchpad/index.en.html; the translation script is scratchpad/th.py.
- What we do bullets: grey pills replaced with a plain ✓ list (green-soft check circle). The 'ใหม่' tag is now a solid green 'NEW' pill with a pulsing dot (mobile menu says NEW too).
- Removed the small kicker labels above Services / How it works / Results / Plans headings (user request). AEO band and final CTA kickers kept.
- Spacing: #how padding 168/136 (mobile 96/72), #work top padding 168 (mobile 96); the two sections were too tight.
- Mobile What we do (final, 2026-12-16): GSAP ScrollTrigger pins the card stage and scrubs cards 2 and 3 up over card 1. This replaced CSS sticky cards, which jittered on iOS. GSAP 3.15 is self-hosted in site/js/ (no CDN). Desktop keeps the scroll-driven tabs.
- Floating contact (2026-12-16): native <details class="fab"> bottom-right (navy chat button → LINE / โทร / อีเมล). Global FAQ `details`/`summary` styles leak in, so .fab resets border, padding and ::after. LINE id, phone and email are still placeholders.
- Mobile nav (2026-12-16): header gets .hide while scrolling down (past 120px, 6px dead zone) and shows on scroll up; never hides while the menu is open. Desktop unchanged.
