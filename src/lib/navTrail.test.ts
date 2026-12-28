import { describe, expect, it } from "bun:test";
import {
  advanceTrail,
  labelFromTitle,
  readTrail,
  type Crumb,
} from "./navTrail";

const crumb = (href: string, label = href): Crumb => ({ href, label });

describe("advanceTrail", () => {
  it("appends new pages and keeps only the last four", () => {
    let trail: readonly Crumb[] = [];
    for (const href of ["/a", "/b", "/c", "/d", "/e"]) {
      trail = advanceTrail(trail, crumb(href));
    }
    expect(trail.map((c) => c.href)).toEqual(["/b", "/c", "/d", "/e"]);
  });

  it("drops what came after a page the visitor returns to", () => {
    const trail = [crumb("/a"), crumb("/b"), crumb("/c")];
    expect(advanceTrail(trail, crumb("/b", "B2"))).toEqual([
      crumb("/a"),
      crumb("/b", "B2"),
    ]);
  });

  it("only refreshes the label when the current page reloads", () => {
    const trail = [crumb("/a"), crumb("/b", "old")];
    expect(advanceTrail(trail, crumb("/b", "new"))).toEqual([
      crumb("/a"),
      crumb("/b", "new"),
    ]);
  });

  it("treats the same path with another query as another page", () => {
    const trail = [crumb("/suggestions")];
    expect(
      advanceTrail(trail, crumb("/suggestions?genre=27")).map((c) => c.href),
    ).toEqual(["/suggestions", "/suggestions?genre=27"]);
  });
});

describe("labelFromTitle", () => {
  it("strips the site suffix", () => {
    expect(labelFromTitle("Sugerencias — Pelicoolas")).toBe("Sugerencias");
    expect(labelFromTitle("Fight Club | Pelicoolas")).toBe("Fight Club");
    expect(labelFromTitle("Pelicoolas")).toBe("Pelicoolas");
  });
});

describe("readTrail", () => {
  const storageWith = (value: string | null) => ({ getItem: () => value });

  it("returns only well-formed same-origin crumbs", () => {
    const raw = JSON.stringify([
      crumb("/ok"),
      { href: "https://evil.example", label: "x" },
      { href: "//evil.example/x", label: "x" },
      { href: "/no-label" },
      "junk",
    ]);
    expect(readTrail(storageWith(raw))).toEqual([crumb("/ok")]);
  });

  it("survives corrupt or missing data", () => {
    expect(readTrail(storageWith("{not json"))).toEqual([]);
    expect(readTrail(storageWith(null))).toEqual([]);
  });
});
