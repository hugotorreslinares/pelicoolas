import { describe, expect, it } from "bun:test";
import {
  breadcrumbJsonLd,
  isoDuration,
  serializeJsonLd,
  titleWithYear,
} from "./seo";

describe("breadcrumbJsonLd", () => {
  it("numbers the crumbs from 1 in order", () => {
    const data = breadcrumbJsonLd([
      { name: "Home", url: "https://x.com/" },
      { name: "Fight Club", url: "https://x.com/movie/550" },
    ]) as { itemListElement: { position: number; name: string }[] };
    expect(data.itemListElement.map((c) => [c.position, c.name])).toEqual([
      [1, "Home"],
      [2, "Fight Club"],
    ]);
  });
});

describe("serializeJsonLd", () => {
  it("escapes < so a script tag cannot be closed early", () => {
    const json = serializeJsonLd({ name: "</script><b>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json).name).toBe("</script><b>");
  });
});

describe("titleWithYear", () => {
  it("adds the year when known and omits it otherwise", () => {
    expect(titleWithYear("Fight Club", 1999)).toBe(
      "Fight Club (1999) — Pelicoolas",
    );
    expect(titleWithYear("Fight Club", null)).toBe("Fight Club — Pelicoolas");
  });
});

describe("isoDuration", () => {
  it("formats minutes as an ISO 8601 duration", () => {
    expect(isoDuration(139)).toBe("PT139M");
  });
});
