# KAFEMANDU — Design Plan

Written before any app code. Facts about the business come **only** from the brief's §1 table; everything else
is either design or a marked TODO.

## 0. Inputs found

| Input | Result |
|---|---|
| `/client-assets` (logo, guidelines, photos, video) | **Not present.** So: temporary typographic wordmark, brief's fonts/colours, licensed stock imagery. All marked as swap-outs. |
| `web-design` skill | Read. Applied: one focal point per section, 2 type families, ≥44 px targets, no decorative noise, concrete specs. |
| `frontend-design` skill | Read. Applied: commit to one aesthetic (organic/natural + refined hotel café), non-default fonts, grain texture, one orchestrated load moment, asymmetric composition. |
| `animation-libraries` skill | Read — it is an **empty stub** (only an output-format block, no guidance). Motion decisions therefore follow brief §7 and the `frontend-design` motion rules. |

Stock photos: 31 Unsplash photos downloaded to `public/images/photos/`, each URL verified (see `public/images/CREDITS.md`).
All are `placeholder: true` in content data.

## 1. Concept

**"A Day at Kafemandu."** Kafemandu is not a coffee-first chain; it is a full-day table. The site follows the café's day
(Morning → Afternoon → Evening) and so does the menu order (Coffee & Drinks → Breakfast → Lunch → Dinner).
Every page reinforces *first coffee to last course*.

**Aesthetic direction:** *warm, natural, refined hotel café.* Cream paper, deep maroon, thin hairlines, arch-shaped image
masks (a calm architectural motif, not trendy), round "plates" for the small-plates grid. Calm and confident for guests aged 25–70.

**The memorable thing:** the hero opens on the service that is running *right now in Kathmandu*, the palette
warms from cream to candle-lit black as the day moves on, and a pinned scroll story walks from first coffee to reservation.

## 2. Typography

| Role | Face | Why |
|---|---|---|
| Display / headings | **Fraunces** (variable: wght + SOFT; the opsz axis was dropped to cut the font payload from ~120 KB to ~60 KB, which took Home LCP from 3.0 s to 1.6 s on Lighthouse mobile) | A "soft-serif" with generous, slightly wonky curves — warm and hand-made, yet authoritative enough for senior executives. High-contrast at large sizes, sturdy at small. |
| Body / UI | **Source Sans 3** | A humanist sans designed for legibility: open apertures, clear numerals (important for prices/phone/hours), plain at 18 px for older readers. |

Self-hosted through `next/font/google` (downloaded at build time, served from our own origin, no runtime Google request).
Two families, three weights of body (400/600/700), display at 400–600. Not Inter/Poppins/Montserrat.

Scale (base **18 px**, line-height 1.65, nothing below **16 px**):
`16 / 18 / 20 / 24 / 32 / 44 / 60 / 84` (fluid `clamp()` above 32). Measure ≤ 68ch for paragraphs.
Nepali later: add Noto Sans/Serif Devanagari as a third `next/font` family and swap the `--font-*` variables per `lang`; copy lives in
`src/content/*.ts` so a `ne` copy of each file can be added without touching layout.

## 3. Colour tokens (8 + pure black)

Brand colours: `#7f0d15`, `#ffffff`, `#000000`. Derived tokens are warm neutrals and maroon shades only. No other hue exists in the UI;
warm wood/ceramic tones come from photography.

| Token | Hex | Role |
|---|---|---|
| `--maroon` | `#7f0d15` | Brand. CTAs, headings, accents, large fills in evening. |
| `--maroon-deep` | `#560a10` | Derived shade. Hover/pressed, evening fills. |
| `--cream` | `#f6efe3` | Derived. Main "paper" background (with grain ≤ 4 %). |
| `--stone` | `#e7dccb` | Derived. Alternate sections, hairlines, input borders. |
| `--ink` | `#1b1411` | Derived deep warm black. Body text on cream; evening background. (`#000` is reserved for the wordmark/OG.) |
| `--umber` | `#5a473d` | Derived. Secondary text (dark enough for AAA on cream — no light-grey text). |
| `--candle` | `#ebd2a8` | Derived warm highlight, **only on dark** (ink / maroon-deep). |
| `--white` | `#ffffff` | Brand. Cards, form fields, text on maroon. |

**Rule:** maroon is never used as text or a thin line on ink/black (1.7–2.0:1 — fails). On dark backgrounds use cream/white text,
candle accents, and maroon only as large fills.

### Contrast (computed by `scripts/contrast.mjs`)

| Text | Background | Ratio | AA | AAA | Use |
|---|---|---|---|---|---|
| ink `#1b1411` | cream `#f6efe3` | 15.91:1 | ✔ | ✔ | Body on cream |
| ink | white | 18.19:1 | ✔ | ✔ | Body on white |
| umber `#5a473d` | cream | 7.65:1 | ✔ | ✔ | Secondary text |
| umber | white | 8.74:1 | ✔ | ✔ | Secondary text on white |
| ink | stone `#e7dccb` | 13.42:1 | ✔ | ✔ | Body on stone |
| umber | stone | 6.45:1 | ✔ | – | Secondary on stone |
| maroon `#7f0d15` | cream | 9.32:1 | ✔ | ✔ | Headings/links on cream |
| maroon | white | 10.66:1 | ✔ | ✔ | Headings/links on white |
| maroon | stone | 7.86:1 | ✔ | ✔ | Maroon text on stone |
| white | maroon | 10.66:1 | ✔ | ✔ | Primary button |
| cream | maroon | 9.32:1 | ✔ | ✔ | Text on maroon fills |
| white | maroon-deep `#560a10` | 14.52:1 | ✔ | ✔ | Button hover |
| cream | maroon-deep | 12.70:1 | ✔ | ✔ | Evening maroon panels |
| cream | ink | 15.91:1 | ✔ | ✔ | Evening body |
| white | ink | 18.19:1 | ✔ | ✔ | Evening headings |
| candle `#ebd2a8` | ink | 12.40:1 | ✔ | ✔ | Evening highlights |
| candle | maroon-deep | 9.90:1 | ✔ | ✔ | Highlights on maroon |
| ~~maroon~~ | ~~ink / black~~ | ~~1.71 / 1.97:1~~ | ✘ | ✘ | **Never used** |

Focus rings: maroon 3 px (+ white offset) on cream/white; white (+ maroon offset) on maroon; candle on ink.

### The day shifts the palette (subtle)

| Period | Surface | Accent | Text |
|---|---|---|---|
| Morning | cream → white | maroon | ink |
| Afternoon | cream + stone, maroon accents | maroon | ink |
| Evening | ink + maroon-deep panels | candle highlights | cream/white |

Implemented with CSS variables on a `data-day` attribute (`--surface`, `--surface-2`, `--text`, `--accent`, `--line`).
The wordmark/header stay constant so the brand is obvious in all three.

## 4. "A Day at Kafemandu" — how it works

### Time-aware hero
1. **Server renders Morning** (static HTML, fastest LCP, no hydration mismatch).
2. On mount, the client reads the hour in **Asia/Kathmandu** with `Intl.DateTimeFormat({ timeZone: "Asia/Kathmandu" })` (handles UTC+5:45 — no manual offset maths).
   Cut-offs are in `src/content/site.ts` (`dayParts`): Morning 05:00–11:29, Afternoon 11:30–16:59, Evening 17:00–04:59. TODO: align with real service times.
3. The matching image is **pre-decoded** before crossfading, so there is never a blank frame.
4. All three copy blocks and image layers are stacked in one CSS grid cell, so the box is always the tallest of the three: **zero layout shift**.
5. A labelled three-way segmented control (Morning · Afternoon · Evening, real text, ≥ 44 px, arrow-key navigable `role="radiogroup"`) lets visitors switch. Manual choice wins over auto-detection.
6. Layout is deliberately **not** a centred hero: asymmetric two-column — oversized serif headline left, a tall **arch-masked** photograph right, with a small "service" ticket. Slow ~3 % image drift (transform only). SVG steam line on Morning.
7. Reduced motion: crossfade becomes instant, no drift, no steam.

### Scroll story (Home)
- **Desktop (≥ 1024 px, motion allowed):** a 4-panel *pinned horizontal* timeline (`position: sticky` + Motion `useScroll`/`useTransform`; no scroll-jacking —
  native scroll, just mapped to translateX). One strong image and one short line per period, a progress rail with the three period names, background
  interpolating cream → stone → ink, ending on panel 4: **"Reserve your table."**
- **Mobile / tablet / `prefers-reduced-motion`:** the same content as a **stacked vertical** list with simple reveals (or none). Both versions are in the
  DOM; CSS (`lg:` + `motion-reduce:`) decides which is shown, and the hidden one's lazy images never load.
- Keyboard users are never trapped: the pinned track is plain content in DOM order, focusable links inside panels scroll naturally.

### Menu & cities
- Menu order = the day. Tabs with arrow-key support, filters (vegetarian / spice; shown only when `menuFields` is confirmed), small-plates layout of round "plates".
- City switcher (Kathmandu ⇄ Pokhara) is a global context persisted in `localStorage`; header phone, contact button, outlet cards and the reservation form all follow it.

## 5. Motion

| Where | Library | Detail |
|---|---|---|
| Hero crossfade + drift, tab transitions, reveals, plate hover lift, mobile nav | **Motion** (`motion/react`) via `LazyMotion` + `domAnimation` and `m.*` | Small feature bundle; imported only in client components for pages that use them. |
| Pinned timeline | **Motion** `useScroll` + `useTransform` + CSS `position: sticky` | One library instead of two. |
| Steam | Inline SVG + CSS keyframes (transform/opacity) | Zero JS. |
| GSAP / ScrollTrigger / Lenis | **Not used** | Motion covers the pinned timeline; Lenis is smooth-scroll hijacking (brief forbids scroll-jacking that fights the user). Saves ~40 KB. |

Rules: reveals 200–500 ms with `cubic-bezier(.22,.61,.36,1)`, no bounce; animate only `transform` and `opacity`;
`prefers-reduced-motion` ⇒ no pinning, drift, steam or crossfade (final states shown).

## 6. Pages & component inventory

**Pages:** `/` Home · `/menu` · `/locations` (+ `/locations/kathmandu`, `/locations/pokhara`) · `/reserve` · `/franchise` · `/careers` ·
`/shop` (+ `/shop/return/[provider]`) · `/about` · `/contact` · `/legal/privacy` · `/legal/terms` · `/legal/cookies` · 404 · `sitemap.xml` · `robots.txt` · `/og` (branded OG image) · API: `/api/lead`, `/api/payments/initiate`.

**Layout:** `Header` (logo, nav, city phone, Reserve) · `MobileNav` (full-screen overlay) · `Footer` · `SkipLink` · `ConsentBanner` · `ContactButton` (WhatsApp · Live chat · Call) · `CityProvider`/`CitySwitcher`.

**Home:** `Hero` · `DayStory` (pinned + stacked) · `UspBand` (editorial) · `FeaturedPlates` · `CitiesBand` · `GalleryStrip` · `NewsletterBand` · `FranchiseTeaser` · `CareersTeaser`.

**UI primitives:** `Button`/`ButtonLink` · `Container` · `Section` · `Eyebrow` · `Arch` (masked image) · `Plate` · `Field`/`TextInput`/`Select`/`Textarea`/`Checkbox` · `FormStatus` · `Accordion` (FAQ) · `Timeline` · `SampleBadge` · `PaperBg` · `Steam` · `Reveal` · `LiteVideo` · `MapFacade` · `JsonLd`.

**Forms (one endpoint):** `ReservationForm` · `FranchiseForm` · `CareerForm` (CV upload) · `NewsletterForm` · `WaitlistForm` · `ContactForm`.

**Integrations:** `lib/leads/*` (webhook, HubSpot, Zoho, Resend) · `lib/payments/*` (Khalti, eSewa live adapters; Stripe/Razorpay/PayPal stubs) · `lib/analytics.ts` (GA4 + Hotjar after consent) · `lib/whatsapp.ts` · Crisp loader.

## 7. Performance & accessibility plan

- Static generation for every page; the only runtime server code is `/api/*` and OG image.
- Hero: one preloaded AVIF/WebP (`priority`) with explicit `sizes`; the other two hero images load only after the client decides they are needed (then idle-prefetched).
- Fonts via `next/font` (swap-free `display: swap` with fallback metrics adjust), only Latin subsets.
- Third parties (GA4, Hotjar, Crisp, Maps, YouTube): all lazy / consent- or click-gated.
- Motion bundle kept off pages that don't need it; client components only where interaction demands.
- A11y: landmarks, skip link, visible focus, 44 px targets, labelled fields with `aria-describedby` errors and an error summary, keyboard-operable tabs/radiogroups/menus, `aria-live` status messages, contrast table above.

## 8. Taglines (client to choose — none supplied)

1. **From first coffee to last course.** ← *used as the working tagline, marked `TODO` in `site.ts`*
2. A table for every hour.
3. Small plates. Long days. Everyone welcome.

## 9. Open TODOs (all centralised in `src/content/site.ts`)

Everything in brief §10 remains a TODO: logo/guidelines, outlet addresses/pins/phones/WhatsApp/hours, real menu + prices + PDF, real photography/video,
tagline approval, franchise process/investment ranges/FAQ answers/criteria, open roles + HR email, launch product + price, payment provider
credentials (Khalti/eSewa), CRM/webhook/GA4/Hotjar/Crisp IDs, socials + general email, founder story, legal review.

Placeholders carry `placeholder: true` / `sample: true`; a prebuild check **fails production builds** while any remain (unless `ALLOW_SAMPLE_CONTENT=true`).
