import { describe, expect, it } from "vitest";
import {
  SUGGESTION_CATEGORIES,
  isSuggestionDecade,
  isSuggestionSubcategory,
  subcategoryLabel,
} from "./suggestionCategories";
import { TMDB_MOVIE_GENRES } from "./tmdb/genres";

describe("SUGGESTION_CATEGORIES", () => {
  it("only references known genres, with unique subcategories (max 20)", () => {
    for (const c of SUGGESTION_CATEGORIES) {
      expect(TMDB_MOVIE_GENRES[c.genreId]).toBeDefined();
      expect(c.subs.length).toBeGreaterThan(0);
      expect(c.subs.length).toBeLessThanOrEqual(20);
      expect(new Set(c.subs.map((s) => s.keywordId)).size).toBe(c.subs.length);
    }
  });

  it("gives horror a full set of 20 subcategories", () => {
    expect(
      SUGGESTION_CATEGORIES.find((c) => c.genreId === 27)?.subs,
    ).toHaveLength(20);
  });

  it("accepts only a genre's own subcategories", () => {
    const [horror] = SUGGESTION_CATEGORIES;
    const [first] = horror.subs;
    expect(isSuggestionSubcategory(horror.genreId, first.keywordId)).toBe(true);
    expect(isSuggestionSubcategory(35, first.keywordId)).toBe(false);
    expect(isSuggestionSubcategory(999, first.keywordId)).toBe(false);
  });

  it("capitalizes English labels and keeps Spanish ones as written", () => {
    const sub = { keywordId: 1, en: "slasher", es: "Slasher" };
    expect(subcategoryLabel(sub, "en")).toBe("Slasher");
    expect(subcategoryLabel({ ...sub, es: "Zombis" }, "es")).toBe("Zombis");
  });

  it("accepts only whole offered decades", () => {
    expect(isSuggestionDecade(1980)).toBe(true);
    expect(isSuggestionDecade(1985)).toBe(false);
    expect(isSuggestionDecade(1900)).toBe(false);
  });
});
