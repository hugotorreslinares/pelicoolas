import { describe, expect, it } from "bun:test";
import {
  buildTasteProfile,
  matchingGenres,
  tasteScore,
  topGenres,
} from "./tasteProfile";
import type { SeenMovie, WatchlistMovie } from "@/types/filmography";

const seen = (
  tmdbId: number,
  genreIds: number[],
  rating?: number,
): SeenMovie => ({
  tmdbId,
  title: `m${tmdbId}`,
  posterPath: null,
  releaseYear: 2000,
  voteAverage: 7,
  watchedAt: "2026-01-01",
  genreIds,
  ...(rating === undefined ? {} : { rating }),
});

const HORROR = 27;
const COMEDY = 35;
const DRAMA = 18;

describe("buildTasteProfile", () => {
  it("rates loved genres up and ignored genres down", () => {
    const profile = buildTasteProfile(
      [seen(1, [HORROR], 5), seen(2, [HORROR], 5), seen(3, [DRAMA], 3)],
      [],
      [{ genreIds: [COMEDY] }, { genreIds: [COMEDY] }],
    );
    const score = (id: number) => profile.genreScores.get(id) ?? 0;
    expect(score(HORROR)).toBe(1);
    expect(score(DRAMA)).toBeGreaterThan(0);
    expect(score(DRAMA)).toBeLessThan(score(HORROR));
    expect(score(COMEDY)).toBeLessThan(0);
  });

  it("counts the watchlist as mild interest", () => {
    const profile = buildTasteProfile(
      [],
      [{ genreIds: [HORROR] }] as unknown as readonly WatchlistMovie[],
      [],
    );
    expect(profile.genreScores.get(HORROR)).toBe(1);
  });

  it("is empty without any signal", () => {
    expect(buildTasteProfile([], [], []).genreScores.size).toBe(0);
  });
});

describe("taste helpers", () => {
  const profile = buildTasteProfile(
    [seen(1, [HORROR], 5), seen(2, [HORROR], 5), seen(3, [DRAMA], 2)],
    [],
    [{ genreIds: [COMEDY] }],
  );

  it("scores a movie by the average of its genres", () => {
    expect(tasteScore([HORROR], profile)).toBeGreaterThan(
      tasteScore([HORROR, COMEDY], profile),
    );
    expect(tasteScore([], profile)).toBe(0);
    expect(tasteScore([999], profile)).toBe(0);
  });

  it("lists only liked genres, strongest first", () => {
    expect(topGenres(profile, 3)).toEqual([HORROR]);
    expect(matchingGenres([COMEDY, HORROR], profile)).toEqual([HORROR]);
  });
});
