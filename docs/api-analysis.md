# Phase 1 — API & Data Observations (Task 3)

> **Strict Passive Rule:** Only requests naturally generated during ordinary public browsing were observed. No endpoints were guessed, enumerated, probed, or replayed. No forms were submitted.

---

## 1. Summary of Naturally Generated Data Requests
- **First-party JSON / REST / GraphQL APIs observed:** **None (`0`)** across all 15 visited pages (`VERIFIED`, Evidence `E-03`).
- **First-party dynamic data transport observed:** **Next.js React Server Components (RSC) Flight requests** (`GET /<route>?_rsc=<token>`, `Content-Type: text/x-component`) triggered automatically by Next.js link prefetching (`VERIFIED`).
- **First-party image proxy endpoint observed:** `GET /_next/image?url=<encoded>&w=<width>&q=<quality>` returning `image/webp` (`VERIFIED`).
- **Third-party telemetry endpoint observed:** `POST https://analytics.google.com/g/collect?...` returning `204 No Content` (`VERIFIED`).

## 2. Observed First-Party Request Patterns

| Method | Endpoint Pattern | Resource Type | Status | Content-Type | Cache-Control | Purpose |
|---|---|---|---|---|---|---|
| `GET` | `/<route>` | `document` | `200` | `text/html; charset=utf-8` | `s-maxage=31536000` (static) / dynamic headers | Full SSR/SSG page document |
| `GET` | `/<static-route>?_rsc=<hash>` | `fetch` | `200` | `text/x-component` | `s-maxage=31536000` (`x-nextjs-cache: HIT`) | RSC prefetch payload (~8.6–12.3 KB) |
| `GET` | `/<dynamic-route>?_rsc=<hash>` | `fetch` | `200` | `text/x-component` | `private, no-cache, no-store, max-age=0, must-revalidate` | Dynamic route RSC prefetch stub (~153–213 B) |
| `GET` | `/_next/static/chunks/*.js` | `script` | `200` | `application/javascript; charset=UTF-8` | `public, max-age=31536000, immutable` | Bundled JS chunks |
| `GET` | `/_next/static/css/*.css` | `stylesheet` | `200` | `text/css; charset=UTF-8` | `public, max-age=31536000, immutable` | Stylesheets |
| `GET` | `/_next/static/media/*.woff2` | `font` | `200` | `font/woff2` | `public, max-age=31536000, immutable` | Preloaded self-hosted fonts |
| `GET` | `/_next/image?url=...&w=1920&q=75` | `image` | `200` *(5 aborted on `/story`)* | `image/webp` | `public, max-age=60, must-revalidate` (`x-nextjs-cache: STALE`) | Next.js image optimization proxy |
| `GET` | `/logo.svg` | `image` | `200` | `image/svg+xml` | `public, max-age=0` | Brand logo SVG |

## 3. Sanitized Example — Homepage RSC Prefetch Requests
All 13 first-party `fetch` calls naturally generated on `https://cynbit.in/` (`VERIFIED`):

```text
GET https://cynbit.in/services?_rsc=SCJVgjZa56qhWaZb        → 200 text/x-component (8,619 B, HIT)
GET https://cynbit.in/team?_rsc=SCJVgjZa56qhWaZb            → 200 text/x-component (8,662 B, HIT)
GET https://cynbit.in/story?_rsc=SCJVgjZa56qhWaZb           → 200 text/x-component (8,622 B, HIT)
GET https://cynbit.in/careers?_rsc=SCJVgjZa56qhWaZb         → 200 text/x-component (159 B, no-store)
GET https://cynbit.in/impact?_rsc=SCJVgjZa56qhWaZb          → 200 text/x-component (8,682 B, HIT)
GET https://cynbit.in/products?_rsc=SCJVgjZa56qhWaZb        → 200 text/x-component (8,632 B, HIT)
GET https://cynbit.in/bitelevate?_rsc=SCJVgjZa56qhWaZb      → 200 text/x-component (12,349 B, HIT)
GET https://cynbit.in/case-studies?_rsc=SCJVgjZa56qhWaZb    → 200 text/x-component (169 B, no-store)
GET https://cynbit.in/bitelevate/paths?_rsc=SCJVgjZa56qhWaZb → 200 text/x-component (9,195 B, HIT)
GET https://cynbit.in/diaries?_rsc=SCJVgjZa56qhWaZb         → 200 text/x-component (159 B, no-store)
GET https://cynbit.in/blog?_rsc=SCJVgjZa56qhWaZb            → 200 text/x-component (153 B, no-store)
GET https://cynbit.in/contact?_rsc=SCJVgjZa56qhWaZb         → 200 text/x-component (8,736 B, HIT)
GET https://cynbit.in/blog/ai-agents-business-operations?_rsc=SCJVgjZa56qhWaZb → 200 text/x-component (213 B, no-store)
```

*(Note: `_rsc` is a public Next.js router cache-busting query token, not a user session or authentication credential.)*

## 4. Public Business Data Structures (Inferred from Rendered UI & Forms)
Because no JSON APIs were called during passive browsing, exact backend schemas are **`UNKNOWN`**. However, the publicly visible UI and form field `name` attributes expose the following public business entities (`INFERRED` from DOM):

- **Product Demo Request (`/products`):** `{ productTab: "STUDIO"|"TENANTEASE"|"REVIO", fullName, email, company, message }`
- **General Contact Inquiry (`/contact`):** `{ fullName, email, company?, industry?, message }`
- **Newsletter Subscription (`/blog`, article pages):** `{ email }`
- **BitElevate Track Signup (`/bitelevate`):** `{ fullName, university, email, phone, track, duration }`
- **Student Internship Application (`/internship`):** `{ fullName, email, phone, whatsapp, dob, gender, [academic fields lacking name attr], noticePeriod, skills, currentCity, permanentAddress, portfolioUrl, linkedinUrl, professionalProfileUrl?, message, referralName?, agreedToTerms }`
- **Content Collections (URLs discovered):**
  - Blog articles (`/blog/<slug>`, 25 links discovered)
  - Case studies (`/case-studies/<slug>`, 14 links discovered)
  - Student diaries (`/diaries/<slug>`, 9 links discovered)
  - Career listings (`/careers/<slug>`)

## 5. Pagination, Filtering & Data Loading Patterns
- **Case Studies Filtering (`/case-studies`):** Category buttons visibly rendered (`ALL SUCCESS STORIES`, `SOFTWARE DEV`, `CLOUD STRATEGY`, `DIGITAL MARKETING`) (`VERIFIED` via screenshot `08-case-studies.png`). Whether filtering executes client-side or triggers server requests was not exercised.
- **Blog Search (`/blog`):** Search form (`<input name="q" placeholder="Search blueprints...">`) rendered in DOM (`VERIFIED`). Not submitted.
- **Pagination:** No pagination query parameters or cursor requests were triggered during initial landing on `/blog`, `/case-studies`, `/diaries`, or `/careers` (`VERIFIED`).
- **Lazy Loading:** On the homepage (`/`), `6` of `7` `<img>` elements use `loading="lazy"` (`VERIFIED`).
- **Data Submission Mechanism:** Whether forms submit via Next.js **Server Actions**, `/api/*` Route Handlers, or a third-party form backend is **`UNKNOWN`** (forms were intentionally not submitted).
