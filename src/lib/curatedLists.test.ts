import { describe, expect, it } from "bun:test";
import { CURATED_LISTS } from "./curatedLists";

describe("CURATED_LISTS", () => {
  it("has unique list ids and a name and description in both languages", () => {
    expect(new Set(CURATED_LISTS.map((l) => l.id)).size).toBe(
      CURATED_LISTS.length,
    );
    for (const list of CURATED_LISTS) {
      expect(list.name.en && list.name.es).toBeTruthy();
      expect(list.description.en && list.description.es).toBeTruthy();
    }
  });

  it("never repeats a movie inside a list or across lists", () => {
    const all = CURATED_LISTS.flatMap((l) => l.movieIds);
    expect(new Set(all).size).toBe(all.length);
  });
});
