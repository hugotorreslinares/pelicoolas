import { describe, expect, it } from "bun:test";
import { buildSitemap } from "./sitemap";

describe("buildSitemap", () => {
  const xml = buildSitemap("https://x.com", ["/", "/movie/550"]);

  it("lists an English and a Spanish URL for every path", () => {
    expect(xml).toContain("<loc>https://x.com/</loc>");
    expect(xml).toContain("<loc>https://x.com/es</loc>");
    expect(xml).toContain("<loc>https://x.com/movie/550</loc>");
    expect(xml).toContain("<loc>https://x.com/es/movie/550</loc>");
    expect(xml.startsWith('<?xml version="1.0"')).toBe(true);
  });

  it("gives each URL the full reciprocal hreflang set with an x-default", () => {
    const block = xml
      .split("\n")
      .find((line) => line.includes("<loc>https://x.com/es/movie/550</loc>"));
    expect(block).toContain('hreflang="en" href="https://x.com/movie/550"/>');
    expect(block).toContain(
      'hreflang="es" href="https://x.com/es/movie/550"/>',
    );
    expect(block).toContain(
      'hreflang="x-default" href="https://x.com/movie/550"/>',
    );
  });

  it("escapes XML special characters", () => {
    expect(buildSitemap("https://x.com", ["/a?b=1&c=2"])).toContain(
      "https://x.com/a?b=1&amp;c=2",
    );
  });
});
