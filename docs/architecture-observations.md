# Phase 1 — Architecture Observations (Task 2)

> **Classification Legend:** `VERIFIED` (directly observed), `INFERRED` (reasonable interpretation), `UNKNOWN` (not determinable via passive observation).  
> **Note:** Observation only — no architectural recommendations or code snippets included in Phase 1.

---

## 1. Rendering Approach
- **Framework:** **Next.js App Router** with **React Server Components (RSC)** (`VERIFIED`, Evidence `E-02`).
  - Observable indicators:
    - Response header `x-powered-by: Next.js`
    - RSC streaming scripts (`self.__next_f`) present in DOM (`hasNextRscFlight: true`, while legacy Pages Router indicators `#__next` and `__NEXT_DATA__` are `false`)
    - Response header `vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept-Encoding`
    - Prefetch responses served with `Content-Type: text/x-component`
    - App Router chunk naming convention: `/_next/static/chunks/app/layout-*.js`, `/_next/static/chunks/app/(marketing)/layout-*.js`, `/_next/static/chunks/app/(marketing)/template-*.js`, `/_next/static/chunks/app/error-*.js`, `/_next/static/chunks/app/not-found-*.js`
- **No other frontend framework indicators detected:** `hasNuxt: false`, `hasAngular: false`, `hasAstro: false`, `hasWordPress: false`, `hasViteClient: false` (`VERIFIED`).

## 2. Static vs Dynamic Content Split
Observed from RSC prefetch response headers generated naturally on the homepage (`VERIFIED`, Evidence `E-04`):

| Route | `Cache-Control` | `x-nextjs-cache` | Observed Payload Size | Interpretation |
|---|---|---|---|---|
| `/` (document) | `s-maxage=31536000` | `HIT` | `16,120 B` transfer (`102,487 B` decoded) | Statically prerendered (`x-nextjs-prerender: 1, 1`) |
| `/services?_rsc=...` | `s-maxage=31536000` | `HIT` | `8,619 B` | Statically prerendered / cached |
| `/team?_rsc=...` | `s-maxage=31536000` | `HIT` | `8,662 B` | Statically prerendered / cached |
| `/story?_rsc=...` | `s-maxage=31536000` | `HIT` | `8,622 B` | Statically prerendered / cached |
| `/impact?_rsc=...` | `s-maxage=31536000` | `HIT` | `8,682 B` | Statically prerendered / cached |
| `/products?_rsc=...` | `s-maxage=31536000` | `HIT` | `8,632 B` | Statically prerendered / cached |
| `/bitelevate?_rsc=...` | `s-maxage=31536000` | `HIT` | `12,349 B` | Statically prerendered / cached |
| `/bitelevate/paths?_rsc=...` | `s-maxage=31536000` | `HIT` | `9,195 B` | Statically prerendered / cached |
| `/contact?_rsc=...` | `s-maxage=31536000` | `HIT` | `8,736 B` | Statically prerendered / cached |
| `/careers?_rsc=...` | `private, no-cache, no-store, max-age=0, must-revalidate` | *(absent)* | `159 B` | Dynamic / non-prerendered RSC route |
| `/case-studies?_rsc=...` | `private, no-cache, no-store, max-age=0, must-revalidate` | *(absent)* | `169 B` | Dynamic / non-prerendered RSC route |
| `/diaries?_rsc=...` | `private, no-cache, no-store, max-age=0, must-revalidate` | *(absent)* | `159 B` | Dynamic / non-prerendered RSC route |
| `/blog?_rsc=...` | `private, no-cache, no-store, max-age=0, must-revalidate` | *(absent)* | `153 B` | Dynamic / non-prerendered RSC route |
| `/blog/ai-agents-business-operations?_rsc=...` | `private, no-cache, no-store, max-age=0, must-revalidate` | *(absent)* | `213 B` | Dynamic / non-prerendered RSC route |

- **Interpretation (`INFERRED`):** Routes such as `/careers`, `/case-studies`, `/diaries`, and `/blog` are configured as dynamic server-rendered routes (possibly reading from a CMS/database or using dynamic APIs/searchParams), whereas core corporate pages are statically prerendered at build time.
- **Note:** Exact data source (file-based markdown, headless CMS, SQL/NoSQL database) is **`UNKNOWN`**.

## 3. Client–Server Communication
- **HTML Document Delivery:** Full server-rendered HTML returned on direct navigation (`status: 200`, `text/html; charset=utf-8`, `gzip`) (`VERIFIED`).
- **Route Prefetching:** On homepage load, Next.js automatically issued **13 `GET` RSC prefetch requests** (`?_rsc=SCJVgjZa56qhWaZb`) for linked routes visible in the navigation/viewport (`VERIFIED`, Evidence `E-03`).
- **REST / GraphQL API Traffic:** Zero (`0`) first-party JSON REST or GraphQL API calls were observed during normal public browsing across all 15 pages (`VERIFIED`).
- **Analytics Telemetry:** `POST https://analytics.google.com/g/collect` (GA4 measurement ID `G-LK6CQWCWX0`) returning `204 No Content` (`VERIFIED`).

## 4. Server, Proxy & Content Delivery Behavior
- **Web Server / Reverse Proxy (`VERIFIED`):** `server: nginx/1.24.0 (Ubuntu)` on all first-party HTML, static, and image proxy responses.
- **CDN Indicators (`VERIFIED`):** No CDN-specific response headers (`cf-ray`, `cf-cache-status`, `x-vercel-id`, `x-cache`, `via`) were observed. Traffic appears to terminate directly at the Nginx Ubuntu server (`INFERRED`).
- **Protocol (`VERIFIED`):** `http/1.1` negotiated for HTML and subresources.
- **Compression (`VERIFIED`):** `content-encoding: gzip` for HTML, JS, CSS, and SVG (`logo.svg`). No Brotli (`br`) observed.
- **Image Delivery (`VERIFIED`):** Next.js built-in image optimizer (`/_next/image?url=...&w=1920&q=75`) converts and serves both local (`/team/mohak.png`) and remote (`images.unsplash.com`, `i.pravatar.cc`, `transparenttextures.com`) images as `image/webp`.
  - Sample `/_next/image` header observation: `cache-control: public, max-age=60, must-revalidate`, `x-nextjs-cache: STALE`, `content-security-policy: script-src 'none'; frame-src 'none'; sandbox;`.

## 5. Observed HTTP Response Headers (Sanitized, `/` Document)

```http
HTTP/1.1 200 OK
cache-control: s-maxage=31536000
content-encoding: gzip
content-type: text/html; charset=utf-8
date: Wed, 23 Dec 2026 15:04:43 GMT
etag: "no8cf2yrxq272s"
server: nginx/1.24.0 (Ubuntu)
vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept-Encoding
x-nextjs-cache: HIT
x-nextjs-prerender: 1, 1
x-nextjs-stale-time: 300
x-powered-by: Next.js
```

**Headers NOT present on the `/` HTML document (`VERIFIED`, Evidence `E-11`):**
- `strict-transport-security`
- `content-security-policy`
- `x-frame-options`
- `x-content-type-options`
- `referrer-policy`
- `permissions-policy`

*(No cookies, authorization headers, or session tokens were inspected or recorded.)*

## 6. Third-Party Integrations Observed
| Integration | Purpose | Evidence | Classification |
|---|---|---|---|
| Google Analytics 4 (`G-LK6CQWCWX0`) | Usage analytics (`page_view` telemetry) | `googletagmanager.com/gtag/js?id=G-LK6CQWCWX0`, `POST analytics.google.com/g/collect` → `204` | `VERIFIED` |
| Google Fonts (`Material Symbols Outlined`) | UI icon font stylesheet | `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:...` | `VERIFIED` |
| Unsplash (`images.unsplash.com`) | Stock imagery proxied via `/_next/image` | Observed on `/case-studies` and other pages | `VERIFIED` |
| Pravatar (`i.pravatar.cc`) | Avatar placeholder URLs proxied via `/_next/image` | Observed (aborted) on `/story` | `VERIFIED` |
| Transparent Textures (`transparenttextures.com`) | Background texture proxied via `/_next/image` | Observed (aborted) on `/story` | `VERIFIED` |

## 7. Unknown / Unverifiable Architecture Details
- Backend programming language or service layer behind form submissions (`UNKNOWN`).
- Database technology (PostgreSQL, MongoDB, Supabase, etc.) or headless CMS (`UNKNOWN`).
- Hosting provider / cloud platform / container orchestration (AWS, GCP, DigitalOcean, bare VPS, Docker, PM2) (`UNKNOWN`).
- CI/CD pipeline, deployment strategy, backup/monitoring setup (`UNKNOWN`).
- Rate limiting, WAF, or server-side validation rules (`UNKNOWN`).
