/**
 * REFERENCE IMPLEMENTATION — NOT Cynbit's actual source code.
 *
 * Scoped Next.js `images` configuration to merge into `next.config.ts`.
 * Uses a fictional remote hostname (`images.example.invalid`) purely as an example.
 */

export interface RemotePattern {
  protocol: "http" | "https";
  hostname: string;
  port?: string;
  pathname: string;
}

export interface NextImageConfig {
  formats: ReadonlyArray<"image/avif" | "image/webp">;
  minimumCacheTTL: number;
  deviceSizes: ReadonlyArray<number>;
  imageSizes: ReadonlyArray<number>;
  remotePatterns: ReadonlyArray<RemotePattern>;
}

/**
 * - Prefer modern compressed formats (AVIF with WebP fallback).
 * - Increase `minimumCacheTTL` from Next.js's 60s default to 24h for
 *   infrequently changing editorial assets (reduces repeated revalidation).
 * - Scope `remotePatterns` strictly to approved hosts and path prefixes.
 */
export const nextImageConfig: NextImageConfig = {
  formats: ["image/avif", "image/webp"],
  minimumCacheTTL: 86_400, // 24 hours
  deviceSizes: [640, 750, 828, 1080, 1200, 1920],
  imageSizes: [64, 96, 128, 256, 384],
  remotePatterns: [
    {
      protocol: "https",
      hostname: "images.example.invalid",
      pathname: "/editorial/**",
    },
  ],
};
