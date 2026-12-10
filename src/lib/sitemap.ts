import { spanishPath } from "./localePath";

const escapeXml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/**
 * One <url> per language version of every path, each listing all versions
 * (including itself) as hreflang alternates — the reciprocal set Google
 * requires. English is the unprefixed default and the x-default.
 */
export function buildSitemap(origin: string, paths: readonly string[]): string {
  const urls = paths.flatMap((path) => {
    const en = escapeXml(`${origin}${path}`);
    const es = escapeXml(`${origin}${spanishPath(path)}`);
    const alternates = [
      `<xhtml:link rel="alternate" hreflang="en" href="${en}"/>`,
      `<xhtml:link rel="alternate" hreflang="es" href="${es}"/>`,
      `<xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>`,
    ].join("");
    return [en, es].map((loc) => `  <url><loc>${loc}</loc>${alternates}</url>`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}
