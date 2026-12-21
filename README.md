# KAFEMANDU website

Marketing and lead-generation site for KAFEMANDU, an all-day café and Pan-Asian restaurant in Kathmandu and Pokhara.
Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Motion (Home page only) · Zod. Ready to deploy on Vercel.

The design rationale (type pairing, colour tokens with contrast ratios, the "A Day at Kafemandu" concept, motion plan, page and component inventory) is in [`DESIGN_PLAN.md`](./DESIGN_PLAN.md).

> **Status: review build.** Everything the brief did not supply (addresses, phone numbers, menu, prices, photos, logo…) is a clearly marked sample or `TODO`. A production build **fails** while sample content remains (see [Sample content guard](#sample-content-guard)).

## Setup

```bash
npm install
cp .env.example .env.local     # every variable is optional; see "Environment variables"
npm run dev                    # http://localhost:3000
```

Requires Node 20.9+. Useful commands:

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Develop / production build (runs the sample-content guard first) / serve the build |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `npm run images:verify` | Every catalogued image exists, decodes, has alt text and a `CREDITS.md` entry; no hot-linked stock URLs (`-- --online` also re-checks each source URL) |
| `npm run audit:a11y` | axe-core (WCAG 2.2 AA) on every page at 375 and 1440 px, in each hero time state and with the consent banner showing |
| `npm run audit:lighthouse` | Lighthouse mobile on Home, Menu, Reserve, Franchise (run against a production server, see below) |
| `npm run shots` | Full-page screenshots of every page at 375/1440 px, plus the hero in each time state (`audit/shots`) |
| `npm run test:leads` | End-to-end test of `/api/lead` (valid, invalid, spam, CV upload, rate limit, integrations present and missing) |
| `npm run test:payments` | Payment adapters in sandbox mode (eSewa signature, server-side pricing, forged callbacks, Khalti error path, waitlist mode) |
| `npm run test:ui` | Browser tests: reservation flow and WhatsApp prefill, consent gating of analytics/chat, contact menu, hero toggle, menu tabs and filters, mobile nav, reduced motion |

The audit and test scripts use your installed Google Chrome through Playwright. Lighthouse and the lead/payment tests need a production build:

```bash
ALLOW_SAMPLE_CONTENT=true npm run build
npx next start -p 3200 &
node scripts/audit-lighthouse.mjs --base http://localhost:3200
node scripts/test-ui.mjs --base http://localhost:3200 --submit fallback   # nothing configured → graceful fallback
npm run test:leads && npm run test:payments
```

## Where to edit content

All copy lives in typed files in `src/content/`, so nothing is hard-coded in components (and a Nepali version can be added later by mirroring these files).

| What | File |
|---|---|
| Business facts, tagline, social links, emails, day-part times, PDF menu path, video, founder story, reservation rules | `src/content/site.ts` |
| Outlets: addresses, phones, hours, map pins, blurbs | `src/content/outlets.ts` |
| Menu (categories in day order, items, prices in NPR, dietary and spice tags) | `src/content/menu.ts` |
| Open roles, CV rules | `src/content/jobs.ts` |
| Launch product (name, price, details; pre-order on/off) | `src/content/product.ts` |
| Page copy | `home.ts`, `about.ts`, `careers.ts`, `contact.ts`, `shop.ts`, `franchise.ts` (process steps, FAQs, form options) |
| Privacy / Terms / Cookies templates | `src/content/legal.ts` |
| Navigation | `src/content/nav.ts` |
| Image alt text, focal points, `placeholder` flag | `src/content/images.ts` |

Opening hours drive the reservation time slots and the JSON-LD for each outlet. Prices are formatted as NPR (रू) by `formatNpr`.

## Swapping in real photos and the logo

**Photos.** The 31 stock photos in `public/images/photos` are placeholders from Unsplash (credits in `public/images/CREDITS.md`). To replace one, save your photo over the file with the same name (for example `hero-morning.jpg`), or point the entry at a new file, then update its width/height in `src/content/images.generated.ts`, write real alt text in `src/content/images.ts`, and set the entry's `placeholder` to `false`. Run `npm run images:verify`. `next/image` serves AVIF/WebP at the right size. Do not re-run `scripts/fetch-images.mjs` after swapping: it regenerates the stock files.

**Logo.** No logo was supplied, so `src/components/ui/Wordmark.tsx` draws a **temporary** typographic wordmark. Replace the component's contents with the real logo (an SVG is best), and replace `src/app/icon.svg` (the favicon). The OG image template is `src/app/og/route.tsx`.

**Video.** Set `site.video` in `site.ts` (provider, id, title, optional poster). Until then, the video slot is hidden. The embed only loads after a click.

## Environment variables

Every integration is optional. A missing variable hides the feature or falls back to WhatsApp/phone and never breaks the build. The full commented list is in `.env.example`.

| Group | Variables | Behaviour when missing |
|---|---|---|
| Site | `NEXT_PUBLIC_SITE_URL` | Falls back to localhost (set it for canonical URLs, sitemap, OG) |
| Sample content | `NEXT_PUBLIC_SHOW_SAMPLE_BADGE`, `ALLOW_SAMPLE_CONTENT` | No ribbons; production build blocked while samples remain |
| Leads | `LEAD_WEBHOOK_URL` (+ `LEAD_WEBHOOK_SECRET`) → n8n / Zapier / any CRM; `HUBSPOT_PORTAL_ID` + `HUBSPOT_FORM_ID_*`; `ZOHO_*`; `RESEND_API_KEY`, `RESEND_FROM`, `LEAD_NOTIFY_EMAIL` | In development, leads are logged to the console. In production with **nothing** configured the API answers 503 and the form shows WhatsApp/phone instead |
| Rate limiting | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | In-memory limiter (fine for one server; use Upstash on Vercel for a shared limit) |
| WhatsApp | `WHATSAPP_KATHMANDU`, `WHATSAPP_POKHARA` (digits with country code, e.g. `9779…`) | Opens WhatsApp's contact picker with the message prefilled; the button is hidden where a number is required |
| WhatsApp Business API | `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_CLOUD_PHONE_ID` | Documented hook only (`src/lib/leads/whatsapp-cloud.ts`); confirmations are not sent yet |
| Analytics | `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_HOTJAR_ID`, `NEXT_PUBLIC_HOTJAR_SV` | Nothing loads. Even when set, they load only after "Accept analytics" |
| Live chat | `NEXT_PUBLIC_CRISP_WEBSITE_ID` | The "Live chat" entry in the contact menu is hidden |
| Payments | `KHALTI_SECRET_KEY`, `KHALTI_ENV`; `ESEWA_PRODUCT_CODE`, `ESEWA_SECRET_KEY`, `ESEWA_ENV`; `ENABLE_STRIPE/RAZORPAY/PAYPAL` (stubs) | Shop switches to waitlist mode |
| Maps | `NEXT_PUBLIC_GOOGLE_MAPS_KEY` | Map facade falls back to a plain embed URL or the directions link |

### How the pieces behave

- **Forms.** All forms post to `/api/lead` with a `type` (`reservation`, `franchise`, `career`, `newsletter`, `waitlist`, `contact`). The server validates with the same Zod schemas as the browser, checks origin, rate-limits (8 per 10 minutes per IP), applies a honeypot and a minimum-fill-time trap (bots get a silent "ok"), and applies business rules (reservation date and time must fit the outlet's opening hours). CVs are checked by size (5 MB), extension and file signature on the server. Franchise leads are tagged `franchise` with high priority. Delivery fans out to every configured destination.
- **Cookies and consent.** GA4 and Hotjar load only after "Accept analytics", and are switched off again if consent is withdrawn (footer → Cookie settings). `track()` is a no-op without consent.
- **One contact button.** WhatsApp, Live chat and Call share a single floating "Contact us" menu that follows the chosen city. Crisp loads only after consent plus first interaction (or idle), or when "Live chat" is chosen.
- **Payments (Shop).** Khalti and eSewa are implemented server-side (initiate and verify; the browser's redirect is never trusted; prices come from `product.ts`, never from the client). **They have been exercised only in sandbox-style tests, not against live merchant accounts.** Stripe, Razorpay and PayPal are stubs behind flags. No orders are stored: "started" and "paid" notices go through the same delivery channels as leads.
- **Day-aware hero.** The server renders the morning state, then the client switches to the current Asia/Kathmandu period without layout shift. The visitor can switch periods with the toggle (arrow keys work).

### Sample content guard

`npm run build` runs `scripts/check-sample-content.mjs` first. It fails the build if any `sample: true` entry exists under `src/content` unless `ALLOW_SAMPLE_CONTENT=true`. When you replace a sample with real content, delete its `sample: true`. (Staging builds can set `ALLOW_SAMPLE_CONTENT=true` and `NEXT_PUBLIC_SHOW_SAMPLE_BADGE=true` to show the "Sample content" ribbon.)

## Verification results (last run)

| Check | Result |
|---|---|
| `npm run lint`, `npx tsc --noEmit`, `npm run build` | Clean, zero errors |
| `npm run images:verify` | 31 of 31 images local, decoded, alt text and credits present |
| axe (WCAG 2.2 AA), every page at 375 and 1440 px, 3 hero states, banner showing | 0 violations |
| Lighthouse mobile (production build) | Home 100/100/100/100 (LCP 1.6 s, CLS 0); Menu, Reserve, Franchise 100/100/100/100; Careers, Shop, About, Pokhara 98–100 in every category; CLS 0 everywhere |
| `npm run test:leads` | 22 of 22 |
| `npm run test:payments` | 12 of 12 |
| `npm run test:ui` | 39 of 39 with integrations set, 38 of 38 with all missing |

Lighthouse and axe cannot judge everything: have a person check the real devices, especially tap targets, screen-reader reading order and the pinned scroll story on a real phone and tablet.

## Known limits

- Outlet JSON-LD includes address, hours, cuisine, menu and reservations. **`geo` and `priceRange` are omitted for now** because the map pins and prices are not supplied; set `geo` and `priceRange` on each outlet in `outlets.ts` and the markup (and the map) will pick them up.
- Sample roles emit `JobPosting` markup; the production build is blocked while they are samples, so they cannot go live by accident.
- The OG image (`/og`) uses a built-in font; swap it for the Fraunces file if you want exact brand matching.
- The in-memory rate limiter resets on each serverless cold start; use Upstash in production.
- English only. Strings are in content files so a Nepali version can be added; the language switch is deliberately not built.

## TODO checklist for the client

- [ ] Logo files and brand guidelines (currently a temporary typographic wordmark)
- [ ] Outlet addresses, map pins, phone and WhatsApp numbers, opening hours (Kathmandu and Pokhara)
- [ ] Full menu: real dish names, descriptions, prices (NPR), dietary tags, PDF menu (`site.menuPdf`)
- [ ] Real food, interior and team photography; video clip(s)
- [ ] Tagline approval (options in `DESIGN_PLAN.md`; the first is the working tagline)
- [ ] Franchise details: process steps, investment ranges, FAQ answers, qualifying criteria
- [ ] Open roles and HR email
- [ ] Launch product details and price; fulfilment (collect or deliver)
- [ ] Payment provider choice and merchant credentials (Khalti / eSewa)
- [ ] CRM choice and keys; webhook URL; GA4 and Hotjar IDs; Crisp ID
- [ ] Social media links; general contact email
- [ ] Founder / brand story (optional)
- [ ] Legal review of Privacy, Terms and Cookie pages (`src/content/legal.ts`)

Every one of these is also marked `TODO:` in `src/content/*.ts`; run `grep -rn "TODO" src/content` to list them.
