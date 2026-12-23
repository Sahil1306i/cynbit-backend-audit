# Targeted Reference Implementations

> **Important Notice:** All files in `recommendations/` are **standalone reference implementations** demonstrating small, practical improvements compatible with Cynbit's observed **Next.js App Router + TypeScript** stack. They are **not** Cynbit's actual source code, do **not** connect to any database or external service, and introduce **zero** runtime dependencies.

---

## Included Implementations

| # | Folder | Finding | Evidence | Summary |
|---|---|---|---|---|
| 1 | [`01-selective-caching/`](./01-selective-caching/) | `F-02` | `E-04`, `E-09` | Selective Next.js server-side `fetch` ISR + cache tags for public editorial content, with explicit `cache: "no-store"` separation for live/personalized data. |
| 2 | [`02-form-validation/`](./02-form-validation/) | `F-04` | `E-13` | Zero-runtime-dependency TypeScript validation/normalization module, streaming size-limited Web-standard POST handler (`400`/`413`/`415`/`422`/`500` + `200` validation-only), PII-safe logging, and **16 local unit tests**. |
| 3 | [`03-image-optimization/`](./03-image-optimization/) | `F-01` | `E-07`, `E-08`, `E-09` | Reusable `next/image` wrapper with responsive `sizes`, lazy loading, `src`-aware local fallback reset, local SVG placeholder asset, and scoped `next.config` image settings. |

## Scope Boundaries
- No website rebuild or clone.
- No separate backend framework, database, queue, Redis, or CDN provisioning.
- No additional live testing against `https://cynbit.in`.
- Fictional URLs (`cms.example.invalid`, `images.example.invalid`, `portfolio.example.invalid`) and mock data are used throughout.

## Reproducible Local Verification
Requires **Node.js `22.18+`** (verified on `v22.22.0`). Dev-only dependencies (`typescript`, `@types/node`) are isolated inside `recommendations/` — no Next.js application is scaffolded.

```bash
cd recommendations
npm install
npm test
npm run typecheck
```

- `npm test`: Runs **16 unit tests** via Node's built-in `node:test` runner (latest result: **16 passed, 0 failed**).
- `npm run typecheck`: Runs `tsc --noEmit -p tsconfig.json` across `public-content.ts`, `validation.ts`, `handler.ts`, `validation.test.ts`, and `image-config.ts` (latest result: **0 errors**).
- Note: `03-image-optimization/OptimizedImage.tsx` is excluded from standalone `tsconfig.json` because `react` and `next` are not installed in this folder; it should be type-checked inside the target Next.js application.
