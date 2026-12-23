# Cynbit — Backend Technical Audit & Engineering Recommendations

**Target Website:** `https://cynbit.in`  
**Review Date:** December 23, 2026  
**Candidate:** Sahil Choudhary  
**Degree:** B.Tech Computer Science and Engineering, JECRC University (Expected Graduation: 2027)  
**Position:** Backend Developer Intern  
**GitHub:** https://github.com/Sahil1306i

---

## Executive Summary & Methodology

This report presents a passive, authorized backend technical review of Cynbit Technologies' public website (`https://cynbit.in`). Observations were collected through ordinary public browsing of **15 publicly accessible pages** (out of 83 internal links discovered via normal navigation) using a headless desktop Chromium browser (`1440×900`). No forms were submitted, no accounts were created, no endpoints were guessed or enumerated, no load testing was performed, and no credentials, cookies, or tokens were collected.

The objective is to document publicly observable architecture, delivery, performance, and data-handling characteristics, and to identify practical, incremental engineering improvements compatible with the existing site.

### Key Highlights
- **6 evidence-backed findings (`F-01`–`F-06`)** grounded in 14 cataloged observations (`E-01`–`E-14`).
- **3 standalone TypeScript reference implementations** under `recommendations/` with zero added runtime dependencies.
- **Local verification:** **16/16 unit tests passing** (`node:test`, `313.77 ms`) and **`tsc --noEmit` exiting with 0 errors** across standalone TypeScript modules (`OptimizedImage.tsx` requires a Next.js/React environment for full type checking).
- **Major limitations:** Single sequential desktop session; passive external visibility only; internal backend languages, databases, form submission handlers, rate limits, and Core Web Vitals (`LCP`, `CLS`, `INP`) remain `UNKNOWN`.

| Priority | ID | Finding Summary | Evidence | Impact | Effort |
|---|---|---|---|---|---|
| P1 | `F-01` | Image delivery & responsive sizing optimization | `E-07`, `E-08`, `E-09` | High | Low |
| P2 | `F-02` | Selective caching & ISR for public editorial routes | `E-04`, `E-09` | High | Low–Medium |
| P3 | `F-04` | Shared form data contract & server-side validation | `E-13` | High | Low–Medium |
| P4 | `F-05` | Graceful asset fallbacks & metadata title consistency | `E-08`, `E-10` | Medium | Low |
| P5 | `F-06` | Nginx HTTP/2, asset cache TTL & security headers | `E-05`, `E-09`, `E-11` | Medium–High | Medium |
| P6 | `F-03` | Core Web Vitals baseline & prefetch telemetry | `E-06`, `E-03`, `E-12` | Medium | Low |

---

## Observable Backend Architecture & API Behaviour

### Technology & Proxy Indicators (`E-02`, `E-05`)
- **Application Framework (`VERIFIED`):** Next.js App Router with React Server Components (RSC), evidenced by `x-powered-by: Next.js`, `self.__next_f` Flight scripts, `vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept-Encoding`, `x-nextjs-cache: HIT`, `x-nextjs-prerender: 1, 1`, and `/_next/static/chunks/app/(marketing)/*`.
- **Server Header (`VERIFIED`) & Reverse Proxy Role (`INFERRED`):** Responses returned `server: nginx/1.24.0 (Ubuntu)` across HTML, static assets, and `/_next/image`. That Nginx acts as a reverse proxy in front of the Next.js server is `INFERRED` from these headers; internal request routing and upstream topology cannot be verified from public responses.
- **Protocol & Encoding (`VERIFIED`):** Negotiated `http/1.1` with `content-encoding: gzip` (no HTTP/2 or Brotli observed).
- **CDN Status (`UNKNOWN`):** No `cf-ray`, `cf-cache-status`, `x-vercel-id`, `x-cache`, or `via` headers were observed; however, header absence does not prove the absence of an upstream CDN/WAF.

### Observed HTTP Response Headers (`/` Document, Sanitized)
```http
HTTP/1.1 200 OK
cache-control: s-maxage=31536000
content-encoding: gzip
content-type: text/html; charset=utf-8
etag: "no8cf2yrxq272s"
server: nginx/1.24.0 (Ubuntu)
vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept-Encoding
x-nextjs-cache: HIT
x-nextjs-prerender: 1, 1
x-nextjs-stale-time: 300
x-powered-by: Next.js
```

### API & Client–Server Communication (`E-03`, `E-04`, `E-12`)
- **No first-party JSON REST/GraphQL API calls were observed** during ordinary public browsing across all 15 pages. This **does not** mean no backend APIs exist: Next.js Server Components execute data reads server-side, and unvisited routes or form submission handlers may call Route Handlers, Server Actions, or external APIs (`UNKNOWN`).
- On `/` load, Next.js automatically issued **13 RSC prefetch requests** (`GET /<route>?_rsc=<token>`, `Content-Type: text/x-component`):
  - **Static/prerendered (`s-maxage=31536000`, `x-nextjs-cache: HIT`, `8.6–12.3 KB`):** `/services`, `/team`, `/story`, `/impact`, `/products`, `/bitelevate`, `/bitelevate/paths`, `/contact`.
  - **Dynamic/uncached (`private, no-cache, no-store, max-age=0, must-revalidate`, `153–213 B`):** `/careers`, `/case-studies`, `/diaries`, `/blog`, `/blog/ai-agents-business-operations`.
- **Third-party integrations observed:** Google Analytics 4 (`G-LK6CQWCWX0`, `POST https://analytics.google.com/g/collect` → `204`), Google Fonts (`Material Symbols Outlined`), Unsplash (`images.unsplash.com`), Pravatar (`i.pravatar.cc`), and Transparent Textures (`transparenttextures.com`).

---

## Performance Findings

All measurements below come directly from Chromium Navigation Timing, Resource Timing, and Paint Timing APIs collected during the single sequential desktop session on December 23, 2026. No hypothetical percentage improvements are claimed.

### Observed TTFB by Route (ms)
| Route | Caching Header | Warm/Cold | TTFB (ms) | DCL (ms) | Resource Transfer (B) |
|---|---|---|---:|---:|---:|
| `/blog` | `no-store` | Warm | 1,331.3 | 1,377.5 | 385,388 |
| `/blog/ai-agents-business-operations` | `no-store` | Warm | 1,048.6 | 1,091.8 | 203,537 |
| `/diaries` | `no-store` | Warm | 888.2 | 974.9 | 36,317 |
| `/case-studies` | `no-store` | Warm | 853.3 | 900.9 | 1,478,038 |
| `/` | `s-maxage=31536000` (`HIT`) | Cold | 827.0 | 10,097.0 | 372,510 |
| `/careers` | `no-store` | Warm | 797.6 | 862.6 | 33,390 |
| `/internship` | *(document)* | Warm | 603.1 | 701.8 | 38,984 |
| `/services` | `s-maxage=31536000` (`HIT`) | Warm | 601.0 | 636.6 | 29,169 |
| `/products` | `s-maxage=31536000` (`HIT`) | Warm | 592.9 | 646.2 | 29,604 |
| `/bitelevate/paths` | `s-maxage=31536000` (`HIT`) | Warm | 395.6 | 433.7 | 35,485 |
| `/bitelevate` | `s-maxage=31536000` (`HIT`) | Warm | 368.3 | 733.7 | 65,563 |
| `/story` | `s-maxage=31536000` (`HIT`) | Warm | 321.9 | 391.4 | 27,652 |
| `/team` | `s-maxage=31536000` (`HIT`) | Warm | 309.5 | 352.8 | 261,278 |
| `/contact` | `s-maxage=31536000` (`HIT`) | Warm | 300.8 | 392.4 | 29,147 |
| `/impact` | `s-maxage=31536000` (`HIT`) | Warm | 296.6 | 367.4 | 201,399 |

### Key Performance Nuances
- **Homepage cold-load anomaly (`E-06`):** `/` recorded `FCP: 10,096 ms`, `DCL: 10,097.0 ms`, and `loadEventEnd: 12,540.5 ms` with the first subresource starting at `8,939.4 ms`. Because this was a single cold-context load and warm navigations completed DCL in `352.8–1,377.5 ms`, persistent slowness is **not** established.
- **Caching & TTFB correlation (`E-04`):** `no-store` routes exhibited higher warm TTFB (`797.6–1,331.3 ms`) than `HIT` routes (`296.6–601.0 ms`). This correlation does **not** prove database latency or a single root cause; even `HIT` routes varied (`/impact` `296.6 ms` vs `/services` `601.0 ms`).
- **Image payload on `/case-studies` (`E-07`):** The 10 externally hosted Unsplash images proxied via `/_next/image?url=...&w=1920&q=75` totaled **`1,443,154 bytes` (`1.38 MiB` / `1.44 MB`)** — top 5: `1,109,900 B`, remaining 5: `333,254 B` (`59,950–436,972 B` each; `1.1–2.3 s`). The complete `/case-studies` resource transfer across all 60 Resource Timing entries was **`1,478,038 bytes` (`1.41 MiB` / `1.48 MB`)** (`34,884 B` non-image resources). Sample `/_next/image` headers returned `cache-control: public, max-age=60, must-revalidate` and `x-nextjs-cache: STALE`.
- **Resource reuse (`E-09`):** `38` URLs appeared in response logs across multiple pages (`36` on `≥ 10` pages), yet total transfer dropped from `372,510 B` on `/` to `~27–39 KB` on text-heavy pages—measurements **consistent with browser cache reuse** for `immutable` `/_next/static/*` assets. Only unhashed `/logo.svg` (`max-age=0`) and `/_next/image` (`max-age=60`) inherently invite revalidation.

---

## Security, Data Handling & Error Handling

### Directly Observed Behaviour
- **Public forms (`E-13`):** Forms on `/products`, `/bitelevate`, `/blog`, `/blog/ai-agents-business-operations`, `/contact`, and `/internship` omit an HTML `action` attribute (HTML default is `GET`) with `noValidate: false`. Several academic fields on `/internship` lack explicit `name` attributes. An omitted `action` attribute does **not** establish the actual submission transport—JavaScript `onSubmit` handlers or Next.js Server Actions may handle submissions. **Actual transport and backend validation remain `UNKNOWN`.**
- **HTTP headers (`E-11`):** The `/` HTML document omitted `strict-transport-security`, `content-security-policy`, `x-frame-options`, `x-content-type-options`, `referrer-policy`, and `permissions-policy`, while exposing `x-powered-by: Next.js` and `server: nginx/1.24.0 (Ubuntu)`. `/_next/image` did include `content-security-policy: script-src 'none'; frame-src 'none'; sandbox;`.
- **Auth UI (`E-14`):** Zero login/admin/portal links appeared among the 83 discovered internal links.
- **Aborted requests & metadata (`E-08`, `E-10`):** Five `/_next/image` requests on `/story` (`i.pravatar.cc`, `transparenttextures.com`) ended with `net::ERR_ABORTED` (client-side cancellation, **not** proven server failure). Most `<title>` tags duplicate `| Cynbit Technologies`; `/case-studies` and `/diaries` fall back to the homepage title.

### Recommended Defensive Practices (Internal Controls Remain `UNKNOWN`)
- **Data minimization:** Evaluate whether `dob` and `permanentAddress` are strictly required at the initial `/internship` intake stage.
- **Input validation & safe parsing:** Enforce `Content-Type: application/json`, streaming payload size limits, field length bounds, `http:`/`https:` URL allowlists, integer year checks, and explicit boolean consent (`agreedToTerms === true`).
- **Structured errors & privacy-safe logging:** Return consistent `400`/`413`/`415`/`422`/`500` JSON responses without stack traces; log correlation IDs, outcome events, and invalid field **names** only—never raw applicant values.
- **Controls requiring internal verification (`UNKNOWN`):** Server-side validation/sanitization, parameterized persistence, rate limiting & spam protection, role-restricted access to applicant PII, retention/deletion schedules, and timestamped consent storage.

### Proposed Validation Error Response (Reference Format — `422`)
```json
{
  "status": "validation_failed",
  "message": "Please review the highlighted fields.",
  "errors": {
    "email": ["Enter a valid email address."],
    "portfolioUrl": ["Portfolio URL must start with http:// or https://."],
    "agreedToTerms": ["You must agree to the privacy terms before submitting."]
  },
  "requestId": "00000000-0000-4000-8000-000000000000"
}
```

---

## Recommended Technical Improvements (Reference Implementations)

All code snippets below are **standalone reference implementations** under `recommendations/` — **not** Cynbit's source code and **not** deployed in production.

1. **Selective Caching & Revalidation (`F-02` | `E-04`, `E-09`)** — `recommendations/01-selective-caching/public-content.ts`  
   Uses Next.js `fetch` ISR (`next: { revalidate, tags }`) for public blogs (`900 s` list / `3600 s` detail) and case studies (`3600 s`), while explicitly setting `cache: "no-store"` on time-sensitive job availability or personalized data.  
   *Trade-off:* Brief staleness window unless paired with authenticated `revalidateTag()` webhooks; multi-instance hosting needs shared cache storage or per-instance invalidation.

2. **Server-Side Form Validation & Safe Handler (`F-04` | `E-13`)** — `recommendations/02-form-validation/{validation.ts,handler.ts,validation.test.ts}`  
   Zero-runtime-dependency validation module paired with a Web-standard `POST` handler supporting streaming `16 KB` body size enforcement (`413` without full buffering), strict `application/json` media-type parsing with optional charset (`415`), request-level errors for non-object JSON (`400`), structured field errors (`422`), `persisted: false` validation-only `200` response, and PII-free structured logs.  
   *Trade-off:* Manual rules suit small forms; larger teams may later adopt a standard schema library. Rate limiting and database persistence remain separate production concerns.

3. **Responsive Image Delivery (`F-01` | `E-07`, `E-08`, `E-09`)** — `recommendations/03-image-optimization/{OptimizedImage.tsx,image-config.ts,public/images/placeholder-card.svg}`  
   Reusable `next/image` wrapper with responsive `sizes` presets, explicit dimensions, lazy loading by default, `failedSrc` state (auto-resetting whenever `src` changes), local SVG fallback, `formats: ["image/avif", "image/webp"]`, `minimumCacheTTL: 86_400`, and scoped `remotePatterns`.  
   *Trade-off:* `onError` requires a `"use client"` boundary; longer TTL delays propagation of replaced images at identical URLs; AVIF encoding uses slightly more CPU on cold cache misses.

---

## Prioritization, Verification & Conclusion

### Recommended Order & Verification Metrics
1. **Quick baseline & hygiene (`F-03`, `F-05`):** Add `useReportWebVitals` telemetry + multi-run Lighthouse/Playwright baselines, fix duplicated/generic `<title>` tags, and add local image fallbacks.
2. **Core Next.js improvements (`F-01`, `F-02`, `F-04`):** Measure `/case-studies` requested `w=` sizes and total image bytes; verify `x-nextjs-cache` headers and multi-run p95 TTFB on editorial routes; run schema unit tests and staging accessibility checks on `/internship`.
3. **Edge/proxy refinement (`F-06`):** Coordinate Nginx HTTP/2, optional Brotli, `/logo.svg` cache policy, `poweredByHeader: false`, `server_tokens off`, and staged security headers (`CSP Report-Only` first).

### Independent Local Verification Results
From `recommendations/` (`Node.js v22.22.0`, devDependencies: `typescript`, `@types/node`):
- **`npm test`:** **16 passed, 0 failed** (`313.77 ms`).
- **`npm run typecheck`:** **0 errors** across `public-content.ts`, `validation.ts`, `handler.ts`, `validation.test.ts`, and `image-config.ts`.
- **`OptimizedImage.tsx`:** Excluded from standalone `tsconfig.json` because `react` and `next` are not installed; must be type-checked inside the target Next.js app.

### Conclusion
Cynbit's public site runs on a modern Next.js App Router foundation with zero observed browser console errors across the 15 reviewed pages. Implementing the targeted changes outlined in this report—responsive image sizing with longer cache TTLs, selective ISR caching for public editorial routes, shared server-side form validation with privacy-safe logging, and staged HTTP header/protocol tuning—would be **expected** to improve maintainability, payload efficiency, and defensive consistency. All anticipated benefits represent expected outcomes pending staging integration and repeat-run measurement rather than demonstrated production gains.

### Technical References
- [Next.js App Router — Caching & Revalidating](https://nextjs.org/docs/app/building-your-application/caching)
- [Next.js `next/image` Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)
- [Next.js Route Handlers](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110)
- [MDN Web Streams API](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)
- [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
