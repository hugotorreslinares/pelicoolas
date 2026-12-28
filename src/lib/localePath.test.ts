import { describe, expect, it } from "bun:test";
import {
  isSpanishPath,
  localizedPath,
  spanishPath,
  stripLocalePrefix,
} from "./localePath";

describe("localePath", () => {
  it("detects the /es prefix only at a segment boundary", () => {
    expect(isSpanishPath("/es")).toBe(true);
    expect(isSpanishPath("/es/movie/550")).toBe(true);
    expect(isSpanishPath("/essay")).toBe(false);
    expect(isSpanishPath("/movie/es")).toBe(false);
  });

  it("strips the prefix and keeps the root", () => {
    expect(stripLocalePrefix("/es")).toBe("/");
    expect(stripLocalePrefix("/es/trending")).toBe("/trending");
    expect(stripLocalePrefix("/trending")).toBe("/trending");
  });

  it("builds Spanish and per-locale paths", () => {
    expect(spanishPath("/")).toBe("/es");
    expect(spanishPath("/person/287")).toBe("/es/person/287");
    expect(localizedPath("/search", "en")).toBe("/search");
    expect(localizedPath("/search", "es")).toBe("/es/search");
  });
});
