/**
 * Absolute site URL used for canonical links, sitemap and Open Graph. Set NEXT_PUBLIC_SITE_URL in production;
 * production builds fall back to the live domain so search engines never see localhost URLs.
 */
const PRODUCTION_URL = "https://www.ggctrust.in";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production" ? PRODUCTION_URL : "http://localhost:3000")
).replace(/\/$/, "");

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
