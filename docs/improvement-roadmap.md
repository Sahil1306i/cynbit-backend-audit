# Phase 2 — Improvement Prioritization & Roadmap

> **Direction:** Small, high-value, maintainable improvements compatible with Cynbit's existing **Next.js App Router + TypeScript + Nginx** ecosystem. No site rebuilds, new backends, microservices, or unnecessary dependencies.  
> **Phase Status:** Prioritization and selection only — no implementation code is included yet.

---

## 1. Impact vs. Effort Matrix (Task 4)

| Priority | Finding ID | Improvement Title | Impact | Effort | Complexity | Key Evidence | Recommended Owner |
|---|---|---|---|---|---|---|---|
| **P1** | `F-01` | Image Delivery & Responsive Sizing Optimization | **High** | **Low** | Low | `E-07`, `E-08`, `E-09` | Frontend / Next.js |
| **P2** | `F-02` | Selective Caching & Revalidation (ISR / Tags) for Public Content | **High** | **Low–Medium** | Low–Medium | `E-04`, `E-09` | Full-Stack / Backend |
| **P3** | `F-04` | Shared Form Data Contract & Progressive Validation Design | **High** | **Low–Medium** | Low–Medium | `E-13` | Full-Stack / Backend |
| **P4** | `F-05` | Graceful Error Handling, Asset Fallbacks & Metadata Fixes | **Medium** | **Low** | Low | `E-08`, `E-10` | Frontend / Next.js |
| **P5** | `F-06` | Resource Delivery Efficiency & Baseline Security Headers (Nginx / `next.config`) | **Medium–High** | **Medium** | Low–Medium | `E-05`, `E-09`, `E-11` | DevOps / Platform |
| **P6** | `F-03` | Initial Page Loading Baseline & Core Web Vitals Telemetry | **Medium** *(enabler)* | **Low** | Low | `E-06`, `E-03`, `E-12` | Full-Stack / Platform |

*(Note: `F-03` is listed P6 by direct user-visible change, though establishing baseline telemetry early helps objectively verify `F-01` and `F-02`.)*

---

## 2. Quadrant Overview

```text
           HIGH IMPACT
                |
   [P1] F-01    |   [P2] F-02
   Image Sizing |   Selective ISR Caching
                |   [P3] F-04
                |   Shared Form Validation
                |   [P5] F-06
                |   Nginx HTTP/2 + Headers
----------------+----------------------> EFFORT
   [P4] F-05    |
   Metadata &   |
   Fallbacks    |
   [P6] F-03    |
   CWV Baseline |
                |
           LOW IMPACT
```

---

## 3. Selected TOP 3 Improvements for Standalone Code Examples (Next Phase)

Selected for maximum engineering relevance to a **Backend / Full-Stack Developer Intern** working inside Cynbit's observed Next.js + TypeScript ecosystem, without altering infrastructure or adding heavy dependencies:

### 1. `F-01` — Image Delivery & Responsive Sizing Optimization
- **Why selected:** Directly addresses the largest verified payload observed in Phase 1 (`1,478,038 B` on `/case-studies` driven by `w=1920` Unsplash images via `/_next/image`) and the `60s` image cache TTL (`E-07`, `E-09`).
- **Planned standalone TypeScript/Next.js demo (next phase):**
  - Minimal `next.config.ts` image configuration (`minimumCacheTTL`, scoped `remotePatterns`).
  - Reusable responsive `<Image>` card component with accurate `sizes` and graceful local fallback state.
- **Extra dependencies required:** None (uses built-in `next/image`).

### 2. `F-02` — Selective Caching & Revalidation for Public Content Routes
- **Why selected:** Directly addresses the verified caching split (`private, no-cache, no-store` on `/careers`, `/case-studies`, `/diaries`, `/blog` vs `s-maxage=31536000` on core pages) and higher observed TTFB on uncached routes (`E-04`). Core backend/rendering-pipeline concern.
- **Planned standalone TypeScript/Next.js demo (next phase):**
  - Next.js App Router data-fetching & route-caching pattern demonstrating time-based ISR (`revalidate`) and tag-based on-demand invalidation (`revalidateTag`) for `/blog` and `/case-studies`, while keeping dynamic search/filter paths explicitly uncached.
- **Extra dependencies required:** None (uses native Next.js App Router caching APIs).

### 3. `F-04` — Shared Form Data Contract & Progressive Validation Design
- **Why selected:** Directly addresses public intake reliability and applicant data hygiene on `/internship`, `/contact`, `/products`, and `/bitelevate` (`E-13`), demonstrating strong backend engineering discipline (validation, typed contracts, structured field errors, safe URL/email checks, consent tracking) without assuming anything about Cynbit's internal database.
- **Planned standalone TypeScript/Next.js demo (next phase):**
  - Zero-dependency (or minimal standard) shared TypeScript validation module usable identically by client form components and a Next.js Route Handler / Server Action, plus an accessible form field mapping pattern ensuring every field has explicit `name`, `id`, and field-level error output.
- **Extra dependencies required:** None (pure TypeScript + standard Next.js Route Handler/Server Action types).

---

## 4. Incremental Execution Sequence (High-Level)

1. **Quick Baseline & Metadata Hygiene (`F-03`, `F-05`):** Add repeatable multi-run measurements / `useReportWebVitals` reporting and clean up duplicated/generic `<title>` metadata and broken/placeholder asset references.
2. **High-Impact Next.js App Changes (`F-01`, `F-02`, `F-04`):** Roll out responsive image sizing + cache TTL tuning, selectively convert eligible editorial routes from `no-store` to ISR/tag-revalidated caching, and standardize shared form validation contracts.
3. **Edge / Proxy Refinement (`F-06`):** Coordinate with infrastructure owner to review Nginx HTTP/2, optional Brotli, `/logo.svg` cache policy, header minimization (`poweredByHeader: false`, `server_tokens off`), and staged rollout of security headers (`CSP Report-Only` first).

*(No changes to Cynbit's database, hosting provider, or deployment architecture are required for Steps 1–2.)*
