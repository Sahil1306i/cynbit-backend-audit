# Phase 1 — Performance Observations (Task 4)

> **Measurement Source:** Real Chromium Navigation Timing API (`performance.getEntriesByType('navigation')`), Resource Timing API (`performance.getEntriesByType('resource')`), Paint Timing API, and Playwright network listeners captured sequentially on **2026-12-23** (`1440×900`, single cold browser context).  
> **Integrity Note:** No measurements are invented or estimated. Unmeasured metrics are explicitly noted as unavailable/N/A.

---

## 1. Per-Page Loading & Transfer Summary (15 Pages)

| # | Route | Wall Clock (ms) | TTFB (ms) | DCL (ms) | Load Event End (ms) | Doc Transfer (B) | Reqs Captured | Perf Resources | Total Resource Transfer (B) | Failed Reqs |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | `/` *(cold)* | 14,569 | 827.0 | 10,097.0 | 12,540.5 | 16,120 | 48 | 46 | 372,510 | 0 |
| 2 | `/story` | 3,958 | 321.9 | 391.4 | 661.2 | 11,513 | 44 | 42 | 27,652 | **5** |
| 3 | `/team` | 3,977 | 309.5 | 352.8 | 638.3 | 11,313 | 52 | 50 | 261,278 | 0 |
| 4 | `/careers` | 4,170 | 797.6 | 862.6 | 1,444.6 | 29,173 | 51 | 49 | 33,390 | 0 |
| 5 | `/impact` | 3,645 | 296.6 | 367.4 | 688.8 | 11,206 | 50 | 48 | 201,399 | 0 |
| 6 | `/services` | 3,886 | 601.0 | 636.6 | 927.7 | 12,354 | 52 | 50 | 29,169 | 0 |
| 7 | `/products` | 3,931 | 592.9 | 646.2 | 950.7 | 14,925 | 50 | 48 | 29,604 | 0 |
| 8 | `/case-studies` | 5,687 | 853.3 | 900.9 | 3,217.0 | 31,624 | 62 | 60 | **1,478,038** | 0 |
| 9 | `/bitelevate` | 4,030 | 368.3 | 733.7 | 1,320.9 | 27,103 | 51 | 49 | 65,563 | 0 |
| 10 | `/bitelevate/paths` | 3,708 | 395.6 | 433.7 | 728.4 | 11,672 | 54 | 52 | 35,485 | 0 |
| 11 | `/diaries` | 4,177 | 888.2 | 974.9 | 1,502.0 | 16,094 | 54 | 52 | 36,317 | 0 |
| 12 | `/blog` | 5,224 | **1,331.3** | 1,377.5 | 1,977.5 | 20,583 | 59 | 57 | 385,388 | 0 |
| 13 | `/contact` | 3,691 | 300.8 | 392.4 | 632.3 | 11,959 | 51 | 49 | 29,147 | 0 |
| 14 | `/blog/ai-agents-business-operations` | 4,910 | 1,048.6 | 1,091.8 | 1,662.5 | 25,837 | 54 | 52 | 203,537 | 0 |
| 15 | `/internship` | 4,074 | 603.1 | 701.8 | 1,293.6 | 17,031 | 53 | 51 | 38,984 | 0 |

*(Note: `Wall Clock` includes the script's fixed `1,500ms` post-load settling wait after `networkidle`. Subsequent pages reuse the browser HTTP cache, explaining the drop in `Total Resource Transfer` from `372 KB` on `/` to `~27–39 KB` on text-heavy pages.)*

## 2. Homepage (`/`) Detailed Breakdown
- **Protocol:** `http/1.1` | **Redirect count:** `0`
- **DNS lookup:** `145.9 ms` | **TCP connect:** `640.3 ms` | **TLS handshake:** `337.1 ms`
- **TTFB (`responseStart - requestStart`):** `827.0 ms` | **HTML download:** `11.5 ms`
- **HTML size:** `16,120 B` transfer / `15,820 B` encoded (gzip) / `102,487 B` decoded (~84.6% compression)
- **Paint timings:** `first-paint`: `10,096 ms` | `first-contentful-paint`: `10,096 ms`
- **Cold-load caveat (`E-06`):** First subresource `startTimeMs` was `8,939.4 ms`, despite `ttfbMs` of `827 ms`. Because this occurred only on the very first page load in a fresh Chromium context and was **not** reproduced on subsequent navigations (where DCL ranged `352.8–1,377.5 ms`), the exact cause of the ~8s gap prior to subresource start is **`UNKNOWN`** (possible cold connection/network/browser initialization latency).

### Homepage Resource Breakdown by Initiator Type
| Initiator Type | Count | Transfer (B) | Encoded (B) | Decoded (B) |
|---|---:|---:|---:|---:|
| `script` | 22 | 250,115 | 243,515 | 856,589 |
| `link` (CSS, fonts, preloads) | 8 | 94,126 | 92,026 | 304,229 |
| `fetch` (13 RSC prefetches + 1 GA4) | 14 | 27,927 | 24,027 | 74,350 |
| `img` | 1 | 342 | 42 | 42 |
| `beacon` | 1 | 0 | 0 | 0 |
| **Total (excluding main document)** | **46** | **372,510** | **359,610** | **1,235,210** |

## 3. Notable Heavy Resources — `/case-studies` (`E-07`)
`/case-studies` transferred **`1,478,038 B` (~1.41 MB)** across 60 Resource Timing entries, dominated by 10 externally hosted Unsplash images proxied through `/_next/image`:

| Proxied Unsplash Image (truncated) | Transfer Size (B) | Decoded (B) | Duration (ms) |
|---|---:|---:|---:|
| `photo-1542838132-92c53300491e` | 436,972 | 436,672 | 2,268.7 |
| `photo-1492684223066-81342ee5ff30` | 262,230 | 261,930 | 1,805.9 |
| `photo-1441986300917-64674bd600d8` | 145,106 | 144,806 | 1,821.7 |
| `photo-1584036561566-baf8f5f1b144` | 140,142 | 139,842 | 1,135.1 |
| `photo-1441984904996-e0b6ba687e04` | 125,450 | 125,150 | 2,083.3 |
| `photo-1501504905252-473c47e087f8` | 73,258 | 72,958 | 1,220.7 |
| `photo-1460925895917-afdab827c52f` | 70,074 | 69,774 | 1,748.8 |
| `photo-1499750310107-5fef28a66643` | 69,818 | 69,518 | 1,431.6 |
| `photo-1576091160550-2173dba999ef` | 60,154 | 59,854 | 1,122.8 |
| `photo-1531403009284-440f080d1e12` | 59,950 | 59,650 | 1,134.6 |

## 4. TTFB Pattern: Static vs Dynamic Routes
- **Static / prerendered routes (`s-maxage=31536000`, `x-nextjs-cache: HIT`):** warm TTFB ranged **`296.6–601.0 ms`** (e.g., `/impact` 296.6ms, `/contact` 300.8ms, `/team` 309.5ms, `/story` 321.9ms, `/bitelevate` 368.3ms, `/bitelevate/paths` 395.6ms, `/products` 592.9ms, `/services` 601.0ms).
- **Dynamic / `no-store` routes:** warm TTFB ranged **`797.6–1,331.3 ms`** (`/careers` 797.6ms, `/case-studies` 853.3ms, `/diaries` 888.2ms, `/blog/ai-agents-business-operations` 1,048.6ms, `/blog` 1,331.3ms) — roughly 2–4× slower than static routes (`VERIFIED`).

## 5. Caching Behavior & Repeated Resources
- **38 unique resource URLs** were requested across more than 1 page; **36 of them** appeared on `≥ 10` pages (`VERIFIED`).
- **20+ core shared resources** were requested on all **15 of 15 pages**:
  - 2 preloaded WOFF2 fonts (`/_next/static/media/*.woff2`) — `public, max-age=31536000, immutable`
  - 2 CSS bundles (`/_next/static/css/*.css`) — `public, max-age=31536000, immutable`
  - Shared JS layout/framework chunks (`/_next/static/chunks/*.js`) — `public, max-age=31536000, immutable`
  - `/logo.svg` — **`public, max-age=0`** (unhashed, triggers revalidation)
  - `googletagmanager.com/gtag/js?id=G-LK6CQWCWX0`
  - `fonts.googleapis.com/css2?family=Material+Symbols+Outlined:...`
- **Image proxy cache:** `/_next/image` returned `cache-control: public, max-age=60, must-revalidate` and `x-nextjs-cache: STALE` on sample response (`VERIFIED`).

## 6. Measurements Not Captured / Limitations
- **Core Web Vitals (`LCP`, `CLS`, `INP`):** Not directly recorded by the passive script (`N/A`).
- **Server-side metrics (CPU, memory, DB query latency):** `UNKNOWN` (not observable externally).
- **Repeat-run variance:** Single sequential desktop pass only; network jitter and geographic latency to the server were not controlled across multiple locations.
