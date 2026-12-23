# 03 — Image Delivery & Responsive Sizing Optimization

> **Disclaimer:** `OptimizedImage.tsx` and `image-config.ts` are standalone **reference implementations** demonstrating Next.js image optimization patterns. They are **not** Cynbit's actual source code and use fictional image paths/hosts (`images.example.invalid`, `/images/placeholder-card.svg`).

---

## 1. Problem Statement
Externally hosted editorial images are currently requested via `/_next/image` at `w=1920` even in listing/card contexts, with a short `60 s` cache TTL (`max-age=60, must-revalidate`).

## 2. Finding & Evidence Reference
- **Finding:** `F-01` — Image Delivery & Responsive Sizing Optimization
- **Evidence IDs:** `E-07`, `E-08`, `E-09`

## 3. Observed Behaviour
In Phase 1 passive observation:
- `/case-studies` transferred `1,478,038 B` across `60` Resource Timing entries, dominated by `10` externally hosted Unsplash images proxied via `/_next/image?url=...&w=1920&q=75` (`59.9 KB` to `436.9 KB` each; `1.1–2.3 s` observed durations).
- Sample `/_next/image` response headers showed `cache-control: public, max-age=60, must-revalidate` and `x-nextjs-cache: STALE`.
- On `/story`, `5` `/_next/image` requests wrapping external placeholder domains (`transparenttextures.com`, `i.pravatar.cc/150?u=41..44`) ended with `net::ERR_ABORTED`. *(Cause could be client-side cancellation; server failure is not established.)*

## 4. Proposed Improvement
Pair a scoped `next.config` image policy (`image-config.ts`) with a small reusable responsive wrapper (`OptimizedImage.tsx`) that sets accurate `sizes`, explicit dimensions, lazy loading by default, and a single-attempt local fallback.

```text
BEFORE (Observed on /case-studies)
  Browser card slot --> /_next/image?url=<unsplash>&w=1920&q=75 (large WebP, 60s TTL)

AFTER (Proposed responsive pipeline)
  Browser card slot (sizes="33vw") --> /_next/image (sized AVIF/WebP, 24h TTL)
  External host error              --> single local fallback (/images/placeholder-card.svg)
```

### How the Server-Side Image Pipeline Reduces Unnecessary Transfer
When `next/image` receives accurate `sizes`, the browser selects a smaller width candidate (`srcset`) matching the rendered slot (e.g., `~400–640 px` on a 3-column desktop grid rather than `1920 px`). Next.js then fetches, resizes, and transcodes that smaller variant to AVIF/WebP once and caches it on disk for `minimumCacheTTL` (`86,400 s` instead of `60 s`), reducing both outbound transfer bytes and repeated upstream fetches/re-encoding work. *(No specific savings percentage is claimed here without before/after measurements.)*

## 5. Code Explanation
- **`OptimizedImage.tsx`**
  - `"use client"` wrapper around `next/image` with variant presets (`card`, `hero`, `avatar`).
  - Uses `loading="lazy"` unless `priority={true}` is explicitly set for above-the-fold hero imagery.
  - Requires explicit `width` and `height` to reserve layout space.
  - Tracks `failedSrc` (`string | null`) rather than a sticky boolean, so the local fallback renders once per failing URL and resets automatically whenever `src` changes.
- **`public/images/placeholder-card.svg`**
  - Lightweight local SVG fallback referenced by `DEFAULT_FALLBACK_SRC` (`/images/placeholder-card.svg`).
- **`image-config.ts`**
  - Configures `formats: ["image/avif", "image/webp"]`, `minimumCacheTTL: 86_400`, explicit `deviceSizes`/`imageSizes`, and tightly scoped `remotePatterns` (fictional example host `images.example.invalid`).

## 6. Expected Benefits
- Avoids shipping `1920 px` images into smaller card/avatar containers.
- Reduces repeated revalidation and optimization CPU work via a `24 h` cache TTL.
- Prevents broken-image UX when third-party image hosts fail or stall.
- Limits the Next.js image proxy surface to explicitly approved remote hosts/paths.

## 7. Trade-offs
- **TTL freshness:** Updating a remote image at the exact same URL can take up to `24 h` to refresh (prefer versioned filenames or URL query versions when replacing assets).
- **Client wrapper boundary:** Using `onError` requires `"use client"`, adding a minimal client component boundary compared to a pure Server Component `<Image>`.
- **AVIF encoding cost:** First-time AVIF encoding takes slightly more CPU than WebP on cold cache misses; benchmark on the target Ubuntu host before rollout.

## 8. Integration Guidance
1. Merge `nextImageConfig` into `next.config.ts` under `images`, replacing `images.example.invalid` with only Cynbit's approved image hostnames/paths.
2. Copy the included `public/images/placeholder-card.svg` into the Next.js app's `public/images/` directory and replace external placeholder URLs (`i.pravatar.cc`, `transparenttextures.com`) with self-hosted assets.
3. Swap raw `next/image` usages inside case-study/blog cards to `<OptimizedImage variant="card" ... />` with appropriate `width`/`height`.

## 9. Verification Approach
- Build and inspect `/case-studies` in Chrome DevTools / Playwright across desktop (`1440×900`) and mobile (`390×844`).
- Confirm requested `/_next/image` URLs use smaller `w=` values matching the card layout instead of `w=1920`.
- Verify `Cache-Control` reflects `max-age=86400` and repeat requests hit cache cleanly.
- Simulate a blocked remote image host in staging to confirm the local fallback renders once without retry loops.

### Compatibility Assumptions
- Next.js `14+` / `15+` App Router (`next/image`), React `18+` / `19+`, TypeScript `5+`.
- Zero additional npm dependencies.
