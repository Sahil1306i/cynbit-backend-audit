/**
 * REFERENCE IMPLEMENTATION — NOT Cynbit's actual source code.
 *
 * Demonstrates selective server-side caching for public editorial content
 * in Next.js App Router (14/15+) while keeping personalized or time-sensitive
 * requests explicitly uncached (`cache: "no-store"`).
 *
 * Fictional base URL (`https://cms.example.invalid`) is used purely for illustration.
 */

export interface NextFetchRequestInit extends RequestInit {
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
}

export interface EditorialSummary {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  category: string;
}

export interface JobOpening {
  id: string;
  title: string;
  status: "open" | "closed";
  remainingSlots: number;
}

export type FetchResult<T> =
  | { ok: true; data: T; cachePolicy: "isr" | "no-store" }
  | { ok: false; status: number; message: string; cachePolicy: "isr" | "no-store" };

/** Revalidation windows (seconds) tuned to content volatility. */
export const CACHE_POLICY = {
  blogListSeconds: 900, // 15 minutes
  blogPostSeconds: 3600, // 1 hour
  caseStudySeconds: 3600, // 1 hour
  tags: {
    blog: "public:blog",
    caseStudies: "public:case-studies",
  },
} as const;

const FICTIONAL_CMS_BASE_URL = "https://cms.example.invalid/v1";

type FetchFn = (url: string, init?: NextFetchRequestInit) => Promise<Response>;

/**
 * Fetches public, non-personalized content with Next.js time-based ISR
 * and cache tags for optional on-demand invalidation via `revalidateTag()`.
 */
async function fetchPublicJson<T>(
  url: string,
  revalidateSeconds: number,
  tags: string[],
  fetchImpl: FetchFn = fetch,
): Promise<FetchResult<T>> {
  try {
    const response = await fetchImpl(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      next: { revalidate: revalidateSeconds, tags },
    });

    if (!response.ok) {
      // Non-2xx responses are returned as structured failures rather than cached as valid content.
      return {
        ok: false,
        status: response.status,
        message: "Public content is temporarily unavailable.",
        cachePolicy: "isr",
      };
    }

    const data = (await response.json()) as T;
    return { ok: true, data, cachePolicy: "isr" };
  } catch {
    return {
      ok: false,
      status: 503,
      message: "Unable to reach content source.",
      cachePolicy: "isr",
    };
  }
}

/** Public blog listing — safe to cache briefly with tag-based invalidation. */
export function getPublicBlogPosts(fetchImpl?: FetchFn): Promise<FetchResult<EditorialSummary[]>> {
  return fetchPublicJson<EditorialSummary[]>(
    `${FICTIONAL_CMS_BASE_URL}/blog`,
    CACHE_POLICY.blogListSeconds,
    [CACHE_POLICY.tags.blog],
    fetchImpl,
  );
}

/** Public case studies — changes infrequently, suitable for 1-hour ISR. */
export function getPublicCaseStudies(fetchImpl?: FetchFn): Promise<FetchResult<EditorialSummary[]>> {
  return fetchPublicJson<EditorialSummary[]>(
    `${FICTIONAL_CMS_BASE_URL}/case-studies`,
    CACHE_POLICY.caseStudySeconds,
    [CACHE_POLICY.tags.caseStudies],
    fetchImpl,
  );
}

/**
 * Single public blog article. Uses both the collection tag and a slug tag
 * so updating one article does not require purging unrelated entries.
 */
export function getPublicBlogPostBySlug(
  slug: string,
  fetchImpl?: FetchFn,
): Promise<FetchResult<EditorialSummary>> {
  const safeSlug = encodeURIComponent(slug.trim());
  return fetchPublicJson<EditorialSummary>(
    `${FICTIONAL_CMS_BASE_URL}/blog/${safeSlug}`,
    CACHE_POLICY.blogPostSeconds,
    [CACHE_POLICY.tags.blog, `${CACHE_POLICY.tags.blog}:${safeSlug}`],
    fetchImpl,
  );
}

/**
 * Time-sensitive or personalized data MUST bypass shared caches.
 * Example: live job slot availability or applicant-specific status reads.
 */
export async function getUncachedJobOpenings(
  fetchImpl: FetchFn = fetch,
): Promise<FetchResult<JobOpening[]>> {
  try {
    const response = await fetchImpl(`${FICTIONAL_CMS_BASE_URL}/careers/live-availability`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: "Live job availability could not be loaded.",
        cachePolicy: "no-store",
      };
    }

    const data = (await response.json()) as JobOpening[];
    return { ok: true, data, cachePolicy: "no-store" };
  } catch {
    return {
      ok: false,
      status: 503,
      message: "Unable to load live job availability.",
      cachePolicy: "no-store",
    };
  }
}

/**
 * Local mock fetcher for unit/smoke checks without external network access.
 * Never used in production builds.
 */
export const mockEditorialData: EditorialSummary[] = [
  {
    slug: "example-architecture-note",
    title: "Designing Resilient Web Delivery Pipelines",
    excerpt: "Fictional sample article demonstrating selective ISR caching.",
    publishedAt: "2026-10-01T00:00:00.000Z",
    category: "Engineering",
  },
];
