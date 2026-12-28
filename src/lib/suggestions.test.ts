import { describe, expect, it } from "bun:test";
import { buildTasteProfile } from "./tasteProfile";
import {
  buildRails,
  pickSeeds,
  rankMovies,
  rankPeople,
  withoutKnown,
} from "./suggestions";
import type { SeenMovie, WatchlistMovie } from "@/types/filmography";
import type { MovieDetails, TrendingMovie } from "@/types/movie";

const seenMovie = (
  tmdbId: number,
  extra: Partial<SeenMovie> = {},
): SeenMovie => ({
  tmdbId,
  title: `m${tmdbId}`,
  posterPath: null,
  releaseYear: 2000,
  voteAverage: 7,
  watchedAt: "2026-01-01",
  ...extra,
});

const candidate = (tmdbMovieId: number): TrendingMovie => ({
  tmdbMovieId,
  title: `c${tmdbMovieId}`,
  posterPath: null,
  releaseYear: 2020,
  voteAverage: 7,
  genreIds: [],
});

describe("pickSeeds", () => {
  it("prefers the user's rating, then TMDB score, and skips TV", () => {
    const seeds = pickSeeds(
      [
        seenMovie(1, { voteAverage: 9 }),
        seenMovie(2, { rating: 5, voteAverage: 5 }),
        seenMovie(3, { mediaType: "tv", rating: 5 }),
        seenMovie(4, { voteAverage: 8 }),
      ],
      3,
    );
    expect(seeds.map((m) => m.tmdbId)).toEqual([2, 1, 4]);
  });
});

describe("rankMovies", () => {
  it("ranks by how many seeds recommend it and drops seen/watchlist", () => {
    const bySeed = new Map([
      [1, [candidate(10), candidate(11), candidate(12)]],
      [2, [candidate(13), candidate(11)]],
    ]);
    const watchlist = [{ tmdbId: 12 }] as unknown as readonly WatchlistMovie[];
    const result = rankMovies(bySeed, [seenMovie(10)], watchlist);
    // 11 is hit twice; 13 (rank 0 in seed 2) beats nothing else remaining.
    expect(result.map((m) => m.tmdbMovieId)).toEqual([11, 13]);
  });
});

describe("rankMovies with a taste profile", () => {
  const withGenres = (id: number, genreIds: number[]): TrendingMovie => ({
    ...candidate(id),
    genreIds,
  });
  const profile = buildTasteProfile(
    [
      { ...seenMovie(1, { rating: 5 }), genreIds: [27] },
      { ...seenMovie(2, { rating: 5 }), genreIds: [27] },
    ],
    [],
    [{ genreIds: [35] }, { genreIds: [35] }],
  );
  // Same seed hits: the comedy comes first in TMDB order, horror second.
  const bySeed = new Map([[1, [withGenres(10, [35]), withGenres(11, [27])]]]);

  it("keeps TMDB order without a profile", () => {
    expect(rankMovies(bySeed, [], []).map((m) => m.tmdbMovieId)).toEqual([
      10, 11,
    ]);
  });

  it("lifts liked genres and sinks ignored ones", () => {
    const result = rankMovies(bySeed, [], [], 12, [], profile);
    expect(result.map((m) => m.tmdbMovieId)).toEqual([11, 10]);
  });

  it("lets strong seed agreement outweigh taste", () => {
    // 10 is a disliked genre but pointed to by six seeds; 11 is liked, one seed.
    const many = new Map(
      [1, 2, 3, 4, 5, 6].map((seed) => [
        seed,
        seed === 1
          ? [withGenres(10, [35]), withGenres(11, [27])]
          : [withGenres(10, [35])],
      ]),
    );
    const result = rankMovies(many, [], [], 12, [], profile);
    expect(result[0].tmdbMovieId).toBe(10);
  });
});

describe("rankMovies ignored", () => {
  it("drops movies marked not interested", () => {
    const bySeed = new Map([[1, [candidate(10), candidate(11)]]]);
    const result = rankMovies(bySeed, [], [], 12, [{ tmdbId: 10 }]);
    expect(result.map((m) => m.tmdbMovieId)).toEqual([11]);
  });
});

describe("withoutKnown", () => {
  it("keeps order and drops seen, watchlist and ignored", () => {
    const movies = [10, 11, 12, 13].map(candidate);
    const watchlist = [{ tmdbId: 12 }] as unknown as readonly WatchlistMovie[];
    const result = withoutKnown(movies, [seenMovie(10)], watchlist, [
      { tmdbId: 13 },
    ]);
    expect(result.map((m) => m.tmdbMovieId)).toEqual([11]);
  });
});

describe("buildRails", () => {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => candidate(from + i));

  it("never repeats a movie across rows and skips known ones", () => {
    const bySeed = new Map([
      [1, range(100, 130)],
      [2, range(120, 150)],
    ]);
    const seeds = [seenMovie(1), seenMovie(2)];
    const rails = buildRails(
      bySeed,
      seeds,
      [seenMovie(101)],
      [],
      [{ tmdbId: 102 }],
    );
    const ids = rails.flatMap((r) => r.movies.map((m) => m.tmdbMovieId));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain(101);
    expect(ids).not.toContain(102);
    expect(rails[0].id).toBe("top");
    expect(rails.some((r) => r.seedTitle === "m2")).toBe(true);
  });

  it("drops seed rows with too few new movies", () => {
    const bySeed = new Map([
      [1, range(100, 120)],
      [2, [candidate(100), candidate(101)]],
    ]);
    const rails = buildRails(bySeed, [seenMovie(1), seenMovie(2)], [], [], []);
    expect(rails.some((r) => r.id === "seed-2")).toBe(false);
  });
});

describe("rankMovies at page scale", () => {
  it("fills 60 slots from 15 seeds without any seen or watchlist title", () => {
    // 15 seeds × 30 distinct candidates each; ids 1000-1099 are excluded.
    const bySeed = new Map(
      Array.from({ length: 15 }, (_, s) => [
        s,
        Array.from({ length: 30 }, (_, i) => candidate(1000 + s * 20 + i)),
      ]),
    );
    const seen = Array.from({ length: 50 }, (_, i) => seenMovie(1000 + i));
    const watchlist = Array.from({ length: 50 }, (_, i) => ({
      tmdbId: 1050 + i,
    })) as unknown as readonly WatchlistMovie[];

    const result = rankMovies(bySeed, seen, watchlist, 60);

    expect(result).toHaveLength(60);
    expect(result.every((m) => m.tmdbMovieId >= 1100)).toBe(true);
    expect(new Set(result.map((m) => m.tmdbMovieId)).size).toBe(60);
  });
});

describe("rankPeople", () => {
  const details = (
    id: number,
    directorId: number,
    castIds: readonly number[],
  ): MovieDetails =>
    ({
      id,
      crew: [{ personId: directorId, name: `d${directorId}`, job: "Director" }],
      cast: castIds.map((personId) => ({
        personId,
        name: `a${personId}`,
        character: null,
        profilePath: null,
      })),
    }) as unknown as MovieDetails;

  it("counts shared people across seeds and skips followed ones", () => {
    const result = rankPeople(
      [details(1, 100, [1, 2]), details(2, 100, [2, 3])],
      [{ tmdbId: 3 }] as never,
    );
    expect(result.map((p) => [p.personId, p.seedCount, p.role])).toEqual([
      [100, 2, "director"],
      [2, 2, "actor"],
      [1, 1, "actor"],
    ]);
  });
});
