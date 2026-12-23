"use client";

/**
 * REFERENCE IMPLEMENTATION — NOT Cynbit's actual source code.
 *
 * Reusable Next.js App Router wrapper around `next/image` providing:
 * - Responsive `sizes` presets to avoid requesting w=1920 images for card slots
 * - Explicit aspect ratio / dimensions to help prevent layout shift
 * - Lazy loading by default for below-the-fold images (opt-in `priority`)
 * - Single-attempt local fallback on load error (avoids infinite loops)
 */

import { useState } from "react";
import Image from "next/image";

export type ImageVariant = "card" | "hero" | "avatar";

export interface OptimizedImageProps {
  src: string;
  alt: string;
  variant?: ImageVariant;
  width: number;
  height: number;
  /** Override default responsive `sizes` if the layout differs. */
  sizes?: string;
  /** Local static asset shown once if `src` fails to load. */
  fallbackSrc?: string;
  /** Set true ONLY for above-the-fold LCP/hero imagery. */
  priority?: boolean;
  className?: string;
}

const DEFAULT_SIZES: Record<ImageVariant, string> = {
  card: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  hero: "100vw",
  avatar: "64px",
};

const DEFAULT_FALLBACK_SRC = "/images/placeholder-card.svg";

export function OptimizedImage({
  src,
  alt,
  variant = "card",
  width,
  height,
  sizes,
  fallbackSrc = DEFAULT_FALLBACK_SRC,
  priority = false,
  className,
}: OptimizedImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // Comparing against the current `src` resets fallback state automatically
  // whenever the caller passes a new image source (no extra effect needed).
  const hasFailed = failedSrc === src;
  const effectiveSrc = hasFailed ? fallbackSrc : src;
  const effectiveSizes = sizes ?? DEFAULT_SIZES[variant];

  return (
    <Image
      src={effectiveSrc}
      alt={alt}
      width={width}
      height={height}
      sizes={effectiveSizes}
      priority={priority}
      loading={priority ? "eager" : "lazy"}
      className={className}
      onError={() => {
        // Guard against infinite retry loops if the fallback itself ever fails.
        if (!hasFailed) {
          setFailedSrc(src);
        }
      }}
    />
  );
}
