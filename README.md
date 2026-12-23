# Cynbit — Backend Technical Audit

Passive, evidence-based backend technical audit of **https://cynbit.in** paired with three standalone Next.js App Router + TypeScript reference implementations.

**Final Report:** [Cynbit_Backend_Technical_Audit_Sahil_Choudhary.pdf](./Cynbit_Backend_Technical_Audit_Sahil_Choudhary.pdf) ([Markdown version](./Cynbit_Backend_Technical_Audit_Sahil_Choudhary.md))

---

## Assessment Overview

This repository documents an authorized, passive public review of Cynbit Technologies' website conducted on **December 23, 2026**. Observations were gathered strictly through ordinary public browsing without form submissions, account creation, endpoint enumeration, load testing, or credential/cookie collection. All recommendations are scoped as practical, incremental improvements compatible with the site's observed architecture.

## Key Metrics

| Metric | Value |
|---|---|
| Public pages reviewed | 15 (HTTP `200`, of 83 discovered internal links) |
| Evidence records cataloged | 14 (`E-01`–`E-14`) |
| Engineering findings | 6 (`F-01`–`F-06`) |
| Reference implementations | 3 standalone TypeScript modules |
| Local unit tests | 16 passed, 0 failed (`node:test`, `302.12 ms`) |
| Runtime dependencies added | 0 |

## Key Findings Summary

| Priority | ID | Finding | Evidence | Impact | Effort |
|---|---|---|---|---|---|
| P1 | `F-01` | Image delivery & responsive sizing optimization | `E-07`, `E-08`, `E-09` | High | Low |
| P2 | `F-02` | Selective ISR caching for public editorial routes | `E-04`, `E-09` | High | Low–Medium |
| P3 | `F-04` | Shared form data contract & server-side validation | `E-13` | High | Low–Medium |
| P4 | `F-05` | Graceful asset fallbacks & metadata title consistency | `E-08`, `E-10` | Medium | Low |
| P5 | `F-06` | HTTP/2, asset cache TTL & staged security headers | `E-05`, `E-09`, `E-11` | Medium–High | Medium |
| P6 | `F-03` | Core Web Vitals baseline & prefetch telemetry | `E-06`, `E-03`, `E-12` | Medium | Low |

## Observed Architecture

```mermaid
flowchart LR
  B["Public Browser (VERIFIED)"] -->|HTTPS| N["Nginx 1.24.0 (header VERIFIED / proxy role INFERRED)"]
  N -.->|inferred routing| A["Next.js App Router & RSC (VERIFIED)"]
  B --> T["Third-Party: GA4 & Google Fonts (VERIFIED)"]
  A --> I["External Image Origins (VERIFIED)"]
  A -.->|UNKNOWN| D["CMS / Data Store (UNKNOWN)"]
  A -.->|UNKNOWN| F["Form API / Server Actions (UNKNOWN)"]
```

No first-party JSON REST or GraphQL API requests were observed during ordinary public reads; navigation prefetches used Next.js RSC (`text/x-component`). Internal backend services, databases, and form submission transports cannot be verified passively and remain `UNKNOWN`.

## Reference Implementations

All files under [`recommendations/`](./recommendations/) are **standalone reference implementations** using fictional URLs and mock data—not Cynbit's source code and not deployed to production.

- [`recommendations/01-selective-caching/`](./recommendations/01-selective-caching/) (`F-02`) — Next.js `fetch` ISR + cache tags for public editorial content, with explicit `cache: "no-store"` separation for live/personalized data.
- [`recommendations/02-form-validation/`](./recommendations/02-form-validation/) (`F-04`) — Zero-runtime-dependency TypeScript validation module, streaming size-limited `POST` handler (`400`/`413`/`415`/`422`/`500` + `200` validation-only), PII-safe logging, and 16 unit tests.
- [`recommendations/03-image-optimization/`](./recommendations/03-image-optimization/) (`F-01`) — Reusable `next/image` wrapper with responsive `sizes`, lazy loading, `src`-aware local fallback reset, local SVG placeholder, and scoped `next.config` image settings.

## Local Setup & Verification

Requires **Node.js `22.18+`** (tested on `v22.22.0`). Dev-only packages (`typescript`, `@types/node`) are isolated inside `recommendations/`.

```bash
cd recommendations
npm ci
npm test
npm run typecheck
```

`03-image-optimization/OptimizedImage.tsx` is excluded from standalone `tsconfig.json` because `react` and `next` are not installed in this repository; it should be type-checked inside the target Next.js application.

## Repository Structure

```text
cynbit-backend-audit/
├── README.md
├── .gitignore
├── Cynbit_Backend_Technical_Audit_Sahil_Choudhary.pdf
├── Cynbit_Backend_Technical_Audit_Sahil_Choudhary.md
├── docs/
│   ├── observations.md
│   ├── architecture-observations.md
│   ├── api-analysis.md
│   ├── performance-observations.md
│   ├── technical-findings.md
│   └── improvement-roadmap.md
├── evidence/
│   └── screenshots/
└── recommendations/
    ├── README.md
    ├── package.json
    ├── package-lock.json
    ├── tsconfig.json
    ├── 01-selective-caching/
    ├── 02-form-validation/
    └── 03-image-optimization/
```

## Methodology, Ethical Boundaries & Limitations

- **Passive observation only:** 15 public pages visited sequentially in headless Chromium (`1440×900`). No forms submitted, no accounts created, no vulnerability scanning, no endpoint guessing, no load testing, and no credentials, cookies, or tokens collected.
- **Limitations:** Single sequential desktop session without mobile throttling or Core Web Vitals (`LCP`, `CLS`, `INP`); unverified internal controls, backend languages, databases, CDN presence, and form submission handlers are explicitly marked `UNKNOWN`.
- **Evidence discipline:** Measurements are reported verbatim; no hypothetical performance improvement percentages are claimed.

## Author

**Sahil Choudhary**  
B.Tech Computer Science and Engineering · JECRC University (Expected Graduation: 2027)  
GitHub: [https://github.com/Sahil1306i](https://github.com/Sahil1306i)
