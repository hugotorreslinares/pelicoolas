import type {
  IgnoredMovie,
  SeenMovie,
  WatchlistMovie,
} from "@/types/filmography";

/**
 * What a user likes, learned from what they already did: a score per genre in
 * [-1, 1]. Positive from watched movies (weighted by their own rating) and
 * watchlist entries, negative from movies marked "not interested".
 */
export interface TasteProfile {
  readonly genreScores: ReadonlyMap<number, number>;
}

const WATCHLIST_WEIGHT = 0.5;
const IGNORED_WEIGHT = -1;
const UNRATED_WEIGHT = 0.4; // watched but never rated: a mild positive
const MID_RATING = 2.5; // 1-5 popcorns; 2.5 is the neutral point
// Shrinks the average of genres seen only once or twice, so a single 5-star
// movie doesn't outrank a genre the user has loved ten times.
const SHRINKAGE = 2;
/** A genre counts as "liked" above this score. */
export const LIKED_GENRE_SCORE = 0.3;

function seenWeight(movie: SeenMovie): number {
  return movie.rating === undefined
    ? UNRATED_WEIGHT
    : (movie.rating - MID_RATING) / MID_RATING;
}

export function buildTasteProfile(
  seen: readonly SeenMovie[],
  watchlist: readonly WatchlistMovie[],
  ignored: readonly Pick<IgnoredMovie, "genreIds">[],
): TasteProfile {
  const totals = new Map<number, { sum: number; count: number }>();
  const add = (genreIds: readonly number[] | undefined, weight: number) => {
    for (const id of genreIds ?? []) {
      const entry = totals.get(id) ?? { sum: 0, count: 0 };
      totals.set(id, { sum: entry.sum + weight, count: entry.count + 1 });
    }
  };

  for (const m of seen)
    if (m.mediaType !== "tv") add(m.genreIds, seenWeight(m));
  for (const m of watchlist) add(m.genreIds, WATCHLIST_WEIGHT);
  for (const m of ignored) add(m.genreIds, IGNORED_WEIGHT);

  const raw = [...totals].map(
    ([id, { sum, count }]) => [id, sum / (count + SHRINKAGE)] as const,
  );
  const max = Math.max(0, ...raw.map(([, score]) => Math.abs(score)));
  return {
    genreScores: new Map(
      raw.map(([id, score]) => [id, max === 0 ? 0 : score / max]),
    ),
  };
}

/** Average affinity of a movie's genres, in [-1, 1]; 0 when nothing is known. */
export function tasteScore(
  genreIds: readonly number[],
  profile: TasteProfile,
): number {
  if (genreIds.length === 0) return 0;
  const total = genreIds.reduce(
    (sum, id) => sum + (profile.genreScores.get(id) ?? 0),
    0,
  );
  return total / genreIds.length;
}

/** The user's best-liked genres, strongest first. */
export function topGenres(profile: TasteProfile, limit: number): number[] {
  return [...profile.genreScores]
    .filter(([, score]) => score >= LIKED_GENRE_SCORE)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => id);
}

/** Which of the movie's genres the user likes, strongest first. */
export function matchingGenres(
  genreIds: readonly number[],
  profile: TasteProfile,
  limit = 2,
): number[] {
  return genreIds
    .filter((id) => (profile.genreScores.get(id) ?? 0) >= LIKED_GENRE_SCORE)
    .sort(
      (a, b) =>
        (profile.genreScores.get(b) ?? 0) - (profile.genreScores.get(a) ?? 0),
    )
    .slice(0, limit);
}
