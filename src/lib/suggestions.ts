import type {
  FollowedPerson,
  IgnoredMovie,
  SeenMovie,
  WatchlistMovie,
} from "@/types/filmography";
import type { MovieDetails, TrendingMovie } from "@/types/movie";

/** Below this there is no taste signal worth suggesting from. */
export const MIN_SEEDS_FOR_SUGGESTIONS = 3;

const DEFAULT_SEED_LIMIT = 5;
/** The suggestions page draws on more favourites to reach a full grid. */
export const PAGE_SEED_LIMIT = 15;
export const PAGE_MOVIE_LIMIT = 60;
const CAST_SEED_DEPTH = 5; // top-billed only — extras would dominate the count

/**
 * The watched movies suggestions are derived from: the user's own rating
 * first, then TMDB's score. Movies only — TV ids live in a different TMDB
 * namespace.
 */
export function pickSeeds(
  seen: readonly SeenMovie[],
  limit = DEFAULT_SEED_LIMIT,
): readonly SeenMovie[] {
  return seen
    .filter((m) => m.mediaType !== "tv")
    .sort(
      (a, b) =>
        (b.rating ?? 0) - (a.rating ?? 0) ||
        (b.voteAverage ?? 0) - (a.voteAverage ?? 0),
    )
    .slice(0, limit);
}

type KnownMovieIds = readonly Pick<IgnoredMovie, "tmdbId">[];

function knownIds(
  seen: KnownMovieIds,
  watchlist: KnownMovieIds,
  ignored: KnownMovieIds,
): ReadonlySet<number> {
  return new Set([...seen, ...watchlist, ...ignored].map((m) => m.tmdbId));
}

/** Drops anything watched, saved or marked "not interested". */
export function withoutKnown(
  movies: readonly TrendingMovie[],
  seen: readonly SeenMovie[],
  watchlist: readonly WatchlistMovie[],
  ignored: KnownMovieIds,
): readonly TrendingMovie[] {
  const excluded = knownIds(seen, watchlist, ignored);
  return movies.filter((m) => !excluded.has(m.tmdbMovieId));
}

/**
 * Movies that several seeds point to rank first; TMDB's own order inside
 * each seed's list breaks ties. Anything already watched, on the
 * watchlist or marked "not interested" is dropped.
 */
export function rankMovies(
  candidatesBySeed: ReadonlyMap<number, readonly TrendingMovie[]>,
  seen: readonly SeenMovie[],
  watchlist: readonly WatchlistMovie[],
  limit = 12,
  ignored: readonly Pick<IgnoredMovie, "tmdbId">[] = [],
): readonly TrendingMovie[] {
  const excluded = knownIds(seen, watchlist, ignored);
  const byId = new Map<
    number,
    { movie: TrendingMovie; hits: number; bestRank: number }
  >();

  for (const list of candidatesBySeed.values()) {
    list.forEach((movie, rank) => {
      if (excluded.has(movie.tmdbMovieId)) return;
      const entry = byId.get(movie.tmdbMovieId);
      if (entry) {
        entry.hits += 1;
        entry.bestRank = Math.min(entry.bestRank, rank);
      } else {
        byId.set(movie.tmdbMovieId, { movie, hits: 1, bestRank: rank });
      }
    });
  }

  return [...byId.values()]
    .sort((a, b) => b.hits - a.hits || a.bestRank - b.bestRank)
    .slice(0, limit)
    .map((e) => e.movie);
}

export interface SuggestedPerson {
  readonly personId: number;
  readonly name: string;
  readonly profilePath: string | null;
  readonly role: "director" | "actor";
  /** How many of the seed movies this person worked on. */
  readonly seedCount: number;
}

/**
 * Directors and top-billed actors shared across the seed movies, skipping
 * people already followed. A person on a single seed is still returned
 * (sorted last) so a short list of favourites doesn't yield nothing.
 */
export function rankPeople(
  seedDetails: readonly MovieDetails[],
  followed: readonly FollowedPerson[],
  limit = 6,
): readonly SuggestedPerson[] {
  const followedIds = new Set(followed.map((p) => p.tmdbId));
  const byId = new Map<number, SuggestedPerson>();

  const add = (
    personId: number,
    name: string,
    profilePath: string | null,
    role: SuggestedPerson["role"],
  ) => {
    if (followedIds.has(personId)) return;
    const prev = byId.get(personId);
    byId.set(personId, {
      personId,
      name,
      profilePath: prev?.profilePath ?? profilePath,
      // Directing wins if a person shows up as both across seeds.
      role: prev?.role === "director" ? "director" : role,
      seedCount: (prev?.seedCount ?? 0) + 1,
    });
  };

  for (const movie of seedDetails) {
    for (const c of movie.crew) {
      if (c.job === "Director") add(c.personId, c.name, null, "director");
    }
    for (const c of movie.cast.slice(0, CAST_SEED_DEPTH)) {
      add(c.personId, c.name, c.profilePath, "actor");
    }
  }

  return [...byId.values()]
    .sort((a, b) => b.seedCount - a.seedCount)
    .slice(0, limit);
}
