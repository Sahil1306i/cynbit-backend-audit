# Phase 1 — Website Overview, UX Observations & Evidence Register

> **Scope:** Passive, authorized public browsing of `https://cynbit.in` conducted on **2026-12-23** (UTC `15:04:35Z–15:05:51Z`) using headless Playwright Chromium (`1440×900` desktop viewport).  
> **Strict Boundaries:** No forms were submitted, no accounts were created, no endpoints were guessed or enumerated, no requests were modified or replayed, and no credentials, cookies, or tokens were collected.  
> **Phase Status:** Observation and evidence collection only. No recommendations, Java code, or final report are included in this document.

---

## 1. Website Overview (Task 1)

### 1.1 Website Purpose & Business Functionality
- **Classification:** `VERIFIED`
- **Cynbit Technologies** (`https://cynbit.in`) is a public corporate, marketing, product showcase, content publishing, and internship/talent intake website for a technology company headquartered in Jaipur, Rajasthan, India.
- **Primary business offerings displayed publicly:**
  - **Custom IT & AI Services:** AI Automation (LLM & Agents), Software Development (Web & Mobile), Cloud Systems (AWS & Azure), Technical SEO.
  - **Proprietary Software Suite (`/products`):** Cynbit Studio, TenantEase, and Revio.
  - **BitElevate Ecosystem (`/bitelevate`, `/bitelevate/paths`, `/diaries`):** Remote internships, personalized engineering learning paths, and student diary articles.
  - **Thought Leadership & Proof:** Case Studies (`/case-studies`) and Blog / Insights (`/blog`).
  - **Talent & Lead Intake:** Careers (`/careers`), Student Internship Application (`/internship`), Product Demo Request (`/products`), General Contact Inquiry (`/contact`), and Newsletter Subscription (`/blog`, article pages).

### 1.2 Publicly Accessible Pages Reviewed (15 of 83 Discovered Internal Links)

| # | URL | Status | Page `<title>` | Screenshot Evidence |
|---|---|---|---|---|
| 1 | `https://cynbit.in/` | 200 | `Cynbit Technologies \| AI Automation & Software Solutions Jaipur \| Cynbit Technologies` | `01-home-viewport.png`, `01-home-full.png` |
| 2 | `https://cynbit.in/story` | 200 | `Our Story \| The Vision Behind Cynbit Technologies \| Cynbit Technologies` | `02-story.png` |
| 3 | `https://cynbit.in/team` | 200 | `Core Team \| The Digital Architects Behind Cynbit \| Cynbit Technologies` | `03-team.png` |
| 4 | `https://cynbit.in/careers` | 200 | `Careers \| Cynbit Technologies \| Cynbit Technologies` | `04-careers.png` |
| 5 | `https://cynbit.in/impact` | 200 | `Social Impact \| BitElevate & Manav Seva Trust Partnership \| Cynbit Technologies` | `05-impact.png` |
| 6 | `https://cynbit.in/services` | 200 | `AI Automation & Software Development Services \| Cynbit Technologies` | `06-services.png` |
| 7 | `https://cynbit.in/products` | 200 | `Proprietary Software Suite \| Cynbit Studio, TenantEase & Revio \| Cynbit Technologies` | `07-products.png` |
| 8 | `https://cynbit.in/case-studies` | 200 | `Cynbit Technologies \| AI Automation & Software Solutions Jaipur` | `08-case-studies.png` |
| 9 | `https://cynbit.in/bitelevate` | 200 | `BitElevate: Remote Internships & Real-World Projects \| Cynbit Technologies` | `09-bitelevate.png` |
| 10 | `https://cynbit.in/bitelevate/paths` | 200 | `Design Your Own Career \| Personalized Engineering Paths \| Cynbit Technologies` | `10-bitelevate-paths.png` |
| 11 | `https://cynbit.in/diaries` | 200 | `Cynbit Technologies \| AI Automation & Software Solutions Jaipur` | *(not captured; screenshot cap = 10)* |
| 12 | `https://cynbit.in/blog` | 200 | `Insights & Ideas \| Cynbit Technologies \| Cynbit Technologies` | *(not captured; screenshot cap = 10)* |
| 13 | `https://cynbit.in/contact` | 200 | `Contact Us \| Cynbit Technologies - AI & Software Solutions \| Cynbit Technologies` | *(not captured; screenshot cap = 10)* |
| 14 | `https://cynbit.in/blog/ai-agents-business-operations` | 200 | `How AI Agents Are Transforming Business Operations in 2026 \| Cynbit Insights \| Cynbit Technologies` | *(not captured; screenshot cap = 10)* |
| 15 | `https://cynbit.in/internship` | 200 | `Student Internship Application \| Cynbit Technologies \| Cynbit Technologies` | *(not captured; screenshot cap = 10)* |

**Additional Discovered Internal Route Groups (83 total internal links found via normal crawling; unvisited beyond cap of 15):**
- `/blog/*` (25 links)
- `/case-studies/*` (14 links, e.g. `wizhealth-ai-diagnostic`, `pragya-healths-remote-monitoring`, `wild-basil-supply-chain`, `sofiasa-erp-modernization`, `econtentprep-adaptive-learning`)
- `/careers/*` (multiple intern/role pages)
- `/diaries/*` (9 links)
- Legal/utility footer links: `/privacy`, `/terms`, `/cookies`, `/navigation`

**External Links Discovered (7):**
- `https://www.linkedin.com/company/cynbit-in/`
- `https://www.instagram.com/cynbit.in/`
- `https://www.facebook.com/people/Cynbit-Technologies/61557066036732/`
- `https://x.com/Cynbit_in`
- `https://www.linkedin.com/in/mohak-saini/`
- `https://www.linkedin.com/in/ashutosh-upadhyay1808/`
- `https://www.linkedin.com/in/dhawannama/`

### 1.3 User-Facing Workflows
- **Classification:** `VERIFIED`
1. **Navigation & Exploration:** Top navigation with dropdown groups (`COMPANY`, `EXPERTISE`, `BITELEVATE`), direct links (`BLOG`, `CONTACT`), CTA button (`JOIN US`), plus a footer/mobile navigation bar (`Home`, `Services`, `Products`, `BitElevate`, `Contact`).
2. **Service/Product Discovery:** Viewing offerings and filling a product demo request form on `/products` with product selector tabs (`STUDIO`, `TENANTEASE`, `REVIO`).
3. **Portfolio Filtering:** Case study category filter buttons (`ALL SUCCESS STORIES`, `SOFTWARE DEV`, `CLOUD STRATEGY`, `DIGITAL MARKETING`) visibly rendered on `/case-studies`.
4. **Content Discovery:** Blog search input (`name="q"`, placeholder `Search blueprints...`) and newsletter signup form on `/blog`.
5. **General Inquiry:** Contact form on `/contact`.
6. **Student Internship Application:** Comprehensive multi-section application form on `/internship` and shorter track-selection form on `/bitelevate`.

### 1.4 Publicly Visible Technology Indicators
- **Framework:** Next.js App Router with React Server Components (`x-powered-by: Next.js`, `self.__next_f`, `/_next/static/*`, `text/x-component`) — `VERIFIED`.
- **Reverse Proxy / Web Server:** `nginx/1.24.0 (Ubuntu)` — `VERIFIED`.
- **Styling:** Tailwind-style utility classes present in DOM, CSS served from `/_next/static/css/*.css` — `INFERRED` (Tailwind CSS utility naming pattern; exact build config `UNKNOWN`).
- **Fonts & Icons:** Two self-hosted WOFF2 fonts preloaded under `/_next/static/media/`; Google Fonts Material Symbols Outlined loaded externally — `VERIFIED`.
- **Analytics:** Google Analytics 4 (`G-LK6CQWCWX0`) via `googletagmanager.com/gtag/js` — `VERIFIED`.
- **Backend Language / Database / Cloud Provider / Hosting:** `UNKNOWN` (not exposed via passive observation).

---

## 2. User Experience & Data Handling Observations (Task 5)

### 2.1 Publicly Visible Form Requirements (No Forms Submitted)
All observed `<form>` elements omit an explicit HTML `action` attribute and default to `method="GET (default)"`, with `noValidate: false` (relying on browser HTML5 validation and/or client-side JS handlers — submission handlers were **not** triggered):
- **`/products` (1 form):** Product selector buttons (`STUDIO`, `TENANTEASE`, `REVIO`) + required fields `fullName`, `email` (`type="email"`), `company`, `message`.
- **`/bitelevate` (1 form):** Required fields `fullName`, `university`, `email` (`type="email"`), `phone`, `track` (`<select>`), `duration` (`<select>`).
- **`/blog` (2 forms):**
  - Search form: optional input `name="q"` (`Search blueprints...`).
  - Newsletter form: required `email` (`type="email"`) + `SUBSCRIBE` submit button.
- **`/blog/ai-agents-business-operations` (1 form):** Newsletter signup (`email` required, `type="email"`).
- **`/contact` (1 form):** Required `fullName`, `email` (`type="email"`), `message`; optional `company`, `industry`.
- **`/internship` (1 form):** Extensive intake form including required personal details (`fullName`, `email`, `phone`, `whatsapp`, `dob`, `gender`), academic fields (several inputs/selects lacked explicit `name` attributes in the DOM), selectable lab track buttons (`Full Stack SaaS Lab`, `Python Backend Lab`, `AI & Vector Intelligence Lab`, `Frontend Architecture Lab`, `QA & Automation Lab`, `UI/UX & Design Systems Lab`), `noticePeriod`, `skills`, `currentCity`, `permanentAddress`, `portfolioUrl` (`type="url"`), `linkedinUrl` (`type="url"`), optional `professionalProfileUrl` (`type="url"`), `message`, optional `referralName`, and required `agreedToTerms` checkbox.

### 2.2 Authentication User Interface
- **Classification:** `VERIFIED` (absence on scanned routes)
- No login, sign-up, registration, dashboard, admin, or portal links were discovered among the **83 internal links** collected across the 15 visited public pages.
- No authentication UI or credential prompts were encountered during passive browsing.

### 2.3 Loading States, Empty States, & Naturally Occurring Errors
- **Console errors / JS runtime exceptions (`pageerror`):** `0` errors across all 15 visited pages (`VERIFIED`).
- **Failed network requests:** `5` aborted image proxy requests observed on `https://cynbit.in/story` (`net::ERR_ABORTED` on `/_next/image` proxying `transparenttextures.com` and `i.pravatar.cc` URLs) (`VERIFIED`).
- **Empty states:** Not triggered (no searches/filters submitted or modified).
- **Naturally occurring server error pages:** None encountered (all 15 pages returned HTTP `200`).

### 2.4 Data Presentation Consistency
- **Duplicate `<title>` suffix (`VERIFIED`):** Most pages append `| Cynbit Technologies` twice (e.g., `Careers | Cynbit Technologies | Cynbit Technologies`, `Contact Us | Cynbit Technologies - AI & Software Solutions | Cynbit Technologies`).
- **Generic fallback `<title>` (`VERIFIED`):** `/case-studies` and `/diaries` display the generic homepage title (`Cynbit Technologies | AI Automation & Software Solutions Jaipur`) rather than page-specific titles.
- **Placeholder avatar references (`VERIFIED`):** `/story` triggered `/_next/image` requests targeting `https://i.pravatar.cc/150?u=41..44` and `https://www.transparenttextures.com/patterns/cubes.png`, which aborted during load.

---

## 3. Master Evidence Register

| Evidence ID | Page | Observation | Supporting Evidence | Technical Interpretation | Classification | Confidence | Limitations |
|---|---|---|---|---|---|---|---|
| `E-01` | `/` | Website purpose & brand identity | `01-home-viewport.png`, `01-home-full.png`, H1/body text | Corporate marketing, product showcase, blog/case-studies, and internship intake site | `VERIFIED` | High | Public pages only; 15 of 83 internal links visited |
| `E-02` | `/` | Next.js App Router + RSC stack behind Nginx | Response headers: `server: nginx/1.24.0 (Ubuntu)`, `x-powered-by: Next.js`, `x-nextjs-cache: HIT`, `x-nextjs-prerender: 1, 1`, `vary: rsc, ...` | Self-hosted Next.js Node server behind Nginx reverse proxy on Ubuntu | `VERIFIED` (headers) / `INFERRED` (deployment topology) | High | Exact host/cloud provider and upstream process manager are `UNKNOWN` |
| `E-03` | All 15 | No separate REST/GraphQL JSON API calls during public browsing | Network log captured 0 first-party JSON API calls; dynamic fetches use `GET /<route>?_rsc=...` (`text/x-component`) | Public reads are rendered server-side or prefetched via Next.js RSC Flight payloads | `VERIFIED` | High | Form submission endpoints were not triggered (strict passive rule) |
| `E-04` | `/` | Static vs dynamic route caching split on RSC prefetches | Static: `s-maxage=31536000`, `x-nextjs-cache: HIT` (`/services`, `/team`, `/story`, `/impact`, `/products`, `/bitelevate`, `/bitelevate/paths`, `/contact`). Dynamic: `private, no-cache, no-store, max-age=0, must-revalidate` (`/careers`, `/case-studies`, `/diaries`, `/blog`, `/blog/ai-agents-business-operations`) | Mixed SSG/ISR and dynamic SSR rendering strategy | `VERIFIED` | High | Underlying CMS/database trigger for dynamic routes is `UNKNOWN` |
| `E-05` | All 15 | HTTP/1.1 protocol negotiated; gzip encoding | `nextHopProtocol: "http/1.1"`, `content-encoding: gzip` across HTML/JS/CSS | No HTTP/2 multiplexing or Brotli compression observed on Nginx front-end | `VERIFIED` | High | Tested from a single client environment (Playwright Chromium) |
| `E-06` | `/` | Cold-load FCP/DCL latency anomaly | `navigationTiming`: `ttfbMs: 827`, `responseDownloadMs: 11.5`, `domInteractiveMs: 10096.9`, `loadEventEndMs: 12540.5`, `first-contentful-paint: 10096ms`; first subresource `startTimeMs: 8939.4` | Significant delay occurred before subresource fetching on the initial cold navigation; subsequent warm navigations loaded in `352–1377ms` DCL | `VERIFIED` (numbers) / `UNKNOWN` (exact root cause) | Medium | Single run; could reflect network latency, cold TLS/connection setup, or headless browser startup |
| `E-07` | `/case-studies` | Heavy proxied image payloads via `/_next/image` | Total resource transfer: `1,478,038` bytes (~1.41 MB); 10 Unsplash images proxied via `/_next/image` ranging from `59.9 KB` to `436.9 KB` each, taking `1.1–2.3s` per image | Next.js image optimizer fetches and serves large `w=1920` WebP images from Unsplash | `VERIFIED` | High | Viewport screenshot (`08-case-studies.png`) confirms page layout |
| `E-08` | `/story` | 5 aborted external image proxy requests | `net::ERR_ABORTED` on `/_next/image` URLs wrapping `transparenttextures.com` and `i.pravatar.cc/150?u=41..44` | External placeholder asset requests did not complete during navigation | `VERIFIED` | High | Could be transient or aborted upon navigation/timeout; not retried |
| `E-09` | All 15 | Static asset caching & `/logo.svg` max-age=0 | `/_next/static/*`: `public, max-age=31536000, immutable`; `/logo.svg`: `public, max-age=0`; `/_next/image`: `public, max-age=60, must-revalidate`, `x-nextjs-cache: STALE` | Content-hashed bundles are immutably cached; unhashed `/logo.svg` revalidates every request | `VERIFIED` | High | Browser cache behavior was observed on fresh context navigation |
| `E-10` | All 15 | Duplicate/generic `<title>` metadata | e.g., `/careers` has `\| Cynbit Technologies \| Cynbit Technologies`; `/case-studies` & `/diaries` reuse homepage title | Next.js metadata template likely wraps titles that already include the suffix, or misses route-specific overrides | `VERIFIED` (titles) / `INFERRED` (cause) | High | Observed directly in rendered `<title>` elements |
| `E-11` | `/` | Absence of common HTTP security headers on HTML response | Response headers on `/` omit `strict-transport-security`, `content-security-policy`, `x-frame-options`, `x-content-type-options`, `referrer-policy`, `permissions-policy`; `x-powered-by: Next.js` and `server: nginx/1.24.0 (Ubuntu)` are exposed | Passively observable header configuration; `/_next/image` does include a restrictive `content-security-policy: script-src 'none'; frame-src 'none'; sandbox;` | `VERIFIED` | High | Passive observation only; no vulnerability testing performed |
| `E-12` | All 15 | Third-party Google Analytics 4 & Google Fonts | `googletagmanager.com/gtag/js?id=G-LK6CQWCWX0`, `POST https://analytics.google.com/g/collect` → `204`, `fonts.googleapis.com` Material Symbols Outlined | Standard GA4 telemetry and external icon font stylesheet | `VERIFIED` | High | Client-side tracking event payloads beyond initial `page_view` were not triggered |
| `E-13` | `/internship`, `/contact`, `/products`, `/bitelevate`, `/blog` | Form structures & DOM field attributes | All `<form>` elements lack `action` and default to `GET`; `/internship` contains multiple academic `<input>`/`<select>` fields without `name` attributes | Forms likely use React controlled state and client-side `onSubmit` handlers (unverified without submitting) | `VERIFIED` (DOM) / `INFERRED` (submission handler) | High | Forms were intentionally **not** submitted |
| `E-14` | All 15 | 0 auth/portal routes discovered | 0 matches for login/signin/auth/admin/portal/dashboard across 83 discovered internal links | Public marketing site does not advertise authenticated portals in primary navigation/links | `VERIFIED` | High | Unlinked/private paths were intentionally **not** guessed or probed |
