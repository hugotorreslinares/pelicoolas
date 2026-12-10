import type { Locale } from "@/i18n";

/**
 * Spanish lives under /es so each language has its own crawlable URL (and
 * can carry hreflang). English is the unprefixed default. The middleware
 * rewrites /es/... to the same page with the Spanish locale, so no page
 * needs a second copy.
 */
const ES_PREFIX = /^\/es(?=\/|$)/;

export function isSpanishPath(pathname: string): boolean {
  return ES_PREFIX.test(pathname);
}

/** "/es/movie/550" -> "/movie/550"; "/es" -> "/"; anything else unchanged. */
export function stripLocalePrefix(pathname: string): string {
  if (!isSpanishPath(pathname)) return pathname;
  return pathname.replace(ES_PREFIX, "") || "/";
}

/** "/movie/550" -> "/es/movie/550"; "/" -> "/es". */
export function spanishPath(basePath: string): string {
  return basePath === "/" ? "/es" : `/es${basePath}`;
}

export function localizedPath(basePath: string, locale: Locale): string {
  return locale === "es" ? spanishPath(basePath) : basePath;
}
