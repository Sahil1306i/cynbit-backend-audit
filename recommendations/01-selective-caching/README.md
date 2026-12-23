# 01 — Selective Caching for Public Editorial Content

> **Disclaimer:** `public-content.ts` is a standalone **reference implementation** illustrating Next.js App Router caching patterns. It is **not** Cynbit's actual source code, and `https://cms.example.invalid` is a fictional URL.

---

## 1. Problem Statement
Public editorial pages such as blogs and case studies are mostly read-only and shared identically across visitors, yet some of these routes currently respond with `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` on prefetch requests.

## 2. Finding & Evidence Reference
- **Finding:** `F-02` — Selective Caching & Revalidation for Public Content Routes
- **Evidence IDs:** `E-04`, `E-09`

## 3. Observed Behaviour
In Phase 1 passive observation:
- Core marketing routes (`/services`, `/team`, `/story`, `/impact`, `/products`, `/bitelevate`, `/bitelevate/paths`, `/contact`) returned `s-maxage=31536000` with `x-nextjs-cache: HIT` and warm TTFB of `296.6–601.0 ms`.
- Editorial/listing routes (`/careers`, `/case-studies`, `/diaries`, `/blog`, `/blog/ai-agents-business-operations`) returned `private, no-cache, no-store, max-age=0, must-revalidate` with warm TTFB of `797.6–1,331.3 ms`.
- *(Caveat from Phase 2: Higher TTFB correlates with `no-store` headers, but the exact underlying cause remains `UNKNOWN` without internal source inspection.)*

## 4. Proposed Improvement
Separate **public, low-volatility editorial reads** (cached via Next.js time-based ISR + cache tags) from **time-sensitive or personalized reads** (explicitly fetched with `cache: "no-store"`).

```text
BEFORE (Observed on editorial routes)
  Visitor A --> Next.js Server (no-store) --> Upstream Data Source
  Visitor B --> Next.js Server (no-store) --> Upstream Data Source

AFTER (Proposed selective policy)
  Visitor A --> Next.js Server (ISR HIT / revalidate) --> Returns cached public content
  Visitor B --> Next.js Server (ISR HIT)              --> No redundant upstream read
  Job Slots / Applicant Data --> cache: "no-store"    --> Always fresh, never shared
```

## 5. Code Explanation (`public-content.ts`)
- `CACHE_POLICY`: Centralizes revalidation TTLs (`900 s` for blog lists, `3600 s` for individual posts and case studies) and cache tag names (`public:blog`, `public:case-studies`).
- `fetchPublicJson<T>()`: Wraps `fetch()` with Next.js `next: { revalidate, tags }`. Checks `response.ok` and returns a discriminated union `FetchResult<T>` instead of throwing unhandled errors or caching error payloads.
- `getPublicBlogPostBySlug()`: Adds both the collection tag and a slug-specific tag (`public:blog:<slug>`) for granular invalidation.
- `getUncachedJobOpenings()`: Explicitly uses `cache: "no-store"` to demonstrate data that **must not** be cached in shared responses.

### Cache Invalidation Strategy
- **Time-based (automatic):** Stale entries refresh in the background after the configured `revalidate` window (`15 min` or `1 hour`).
- **On-demand (webhook/admin publish):** Call `revalidateTag("public:blog")` or `revalidateTag(\`public:blog:${slug}\`)` inside an authenticated Next.js Route Handler or Server Action whenever an editor publishes or updates content.
- **When caching MUST be avoided:**
  - Time-sensitive job availability (open/closed state, remaining slots).
  - Applicant submissions, application status checks, or any user-specific data.
  - Arbitrary query-string searches (e.g., `/blog?q=...`) unless keys are strictly bounded.

## 6. Expected Benefits
- Avoids unnecessary per-request server/upstream work for identical public editorial pages.
- Keeps cache boundaries explicit and self-documenting in TypeScript rather than relying on implicit defaults.
- Requires **zero** new infrastructure (no Redis or external CDN layer required).

## 7. Trade-offs
- **Stale data window:** With time-based ISR alone, content edits can take up to `900–3600 s` to appear unless on-demand `revalidateTag()` is wired to content publishes.
- **Single-node memory/disk cache:** Next.js's default cache lives on the application host; multi-instance deployments require shared cache storage or on-demand invalidation per instance.
- **Upstream errors:** Non-2xx responses return `{ ok: false }` cleanly; callers must decide whether to show a graceful fallback UI.

## 8. Integration Guidance
1. Audit why `/blog`, `/case-studies`, `/diaries`, and `/careers` currently emit `no-store` (check for `export const dynamic = "force-dynamic"`, uncached `fetch`, or reading `cookies()`/`headers()`/`searchParams` in the layout/page).
2. Replace raw public editorial fetches with `getPublicBlogPosts()` / `getPublicCaseStudies()` (or apply `export const revalidate = 3600` to pure Server Component pages).
3. Keep live job status and any applicant/search routes explicitly on `cache: "no-store"`.
4. Add an authenticated internal webhook calling `revalidateTag()` if immediate editorial updates are needed.

## 9. Verification Approach
- Build and run in staging (`next build && next start`).
- Request `/blog` and `/case-studies` twice and inspect `Cache-Control` and `x-nextjs-cache` headers (`MISS` → `HIT`, then `STALE`/`REVALIDATED` after TTL or `revalidateTag`).
- Confirm `getUncachedJobOpenings()` always emits `no-store` and returns live changes immediately.
- Run repeated multi-run TTFB comparisons against the Phase 2 baseline.

### Compatibility Assumptions
- Next.js `14+` / `15+` App Router (`fetch` extended with `next: { revalidate, tags }`).
- TypeScript `5+`, no additional npm dependencies.
