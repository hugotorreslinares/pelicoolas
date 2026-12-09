import { readCache, writeCache } from "@/lib/clientCache";
import { resolveWatchRegion } from "@/lib/region";
import type { PersonProfile } from "@/types/person";
import type { CreditDepartment } from "@/types/filmography";
import type {
  FilmographyMovie,
  MovieDetails,
  TrendingMovie,
  TVDetails,
} from "@/types/movie";

// Client-side cached wrappers around this app's own /api/* proxies (never
// TMDB directly — see src/lib/tmdb/* for the server-only client). Centralized
// here because Dashboard, ConnectionsPage, and WrappedStats each fetch the
// same /api/person/{id} for every followed person, and MovieDetailsDialog +
// ConnectionsPage both fetch /api/movie/{id} — duplicated fetch logic that's
// now also duplicated cache-miss cost on every reload.

const PERSON_CACHE_MAX_AGE_MS = 6 * 60 * 60 * 1000; // matches /api/person/[id]'s own 6h server cache
const MOVIE_CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000; // matches /api/movie/[id]'s own 1d server cache

export interface PersonData {
  readonly profile: PersonProfile;
  readonly department: CreditDepartment;
  readonly movies: readonly FilmographyMovie[];
}

export async function fetchPersonData(
  personId: number,
): Promise<PersonData | null> {
  const cacheKey = `person:${personId}`;
  const cached = readCache<PersonData>(cacheKey, PERSON_CACHE_MAX_AGE_MS);
  if (cached) return cached;

  const res = await fetch(`/api/person/${personId}`);
  if (!res.ok) return null;
  const data = (await res.json()) as PersonData;
  writeCache(cacheKey, data);
  return data;
}

// The /api/movie and /api/tv proxies need the region in the querystring
// (see their own comments) to keep TMDB's watch-providers data correct per
// visitor on a shared CDN cache — navigator.language ("es-MX") is the same
// kind of tag resolveWatchRegion already parses out of Accept-Language.
function clientWatchRegion(): string {
  return resolveWatchRegion(
    typeof navigator !== "undefined" ? navigator.language : null,
  );
}

export async function fetchMovieDetails(
  movieId: number,
): Promise<MovieDetails | null> {
  const region = clientWatchRegion();
  const cacheKey = `movie:${movieId}:${region}`;
  const cached = readCache<MovieDetails>(cacheKey, MOVIE_CACHE_MAX_AGE_MS);
  if (cached) return cached;

  const res = await fetch(`/api/movie/${movieId}?region=${region}`);
  if (!res.ok) return null;
  const data = (await res.json()) as { movie: MovieDetails };
  writeCache(cacheKey, data.movie);
  return data.movie;
}

export async function fetchTVDetails(tvId: number): Promise<TVDetails | null> {
  // Own "tv:" cache-key namespace, not shared with fetchMovieDetails'
  // "movie:" — a TV id and a movie id can collide numerically (separate
  // TMDB namespaces), so sharing a key prefix would return the wrong
  // cached details for one of them.
  const region = clientWatchRegion();
  const cacheKey = `tv:${tvId}:${region}`;
  const cached = readCache<TVDetails>(cacheKey, MOVIE_CACHE_MAX_AGE_MS);
  if (cached) return cached;

  const res = await fetch(`/api/tv/${tvId}?region=${region}`);
  if (!res.ok) return null;
  const data = (await res.json()) as { show: TVDetails };
  writeCache(cacheKey, data.show);
  return data.show;
}

/** Recommendations + similar for one movie, uncapped — see /api/movie/[id]/candidates. */
export async function fetchMovieCandidates(
  movieId: number,
): Promise<readonly TrendingMovie[]> {
  const cacheKey = `candidates:${movieId}`;
  const cached = readCache<readonly TrendingMovie[]>(
    cacheKey,
    MOVIE_CACHE_MAX_AGE_MS,
  );
  if (cached) return cached;

  const res = await fetch(`/api/movie/${movieId}/candidates`);
  if (!res.ok) throw new Error(`candidates ${movieId}: ${res.status}`);
  const data = (await res.json()) as { results: readonly TrendingMovie[] };
  writeCache(cacheKey, data.results);
  return data.results;
}

/** Newest Netflix / Prime Video releases in the visitor's region — see /api/streaming/new. */
export async function fetchNewOnStreaming(): Promise<readonly TrendingMovie[]> {
  const region = clientWatchRegion();
  const cacheKey = `streaming-new:${region}`;
  const cached = readCache<readonly TrendingMovie[]>(
    cacheKey,
    MOVIE_CACHE_MAX_AGE_MS,
  );
  if (cached) return cached;

  const res = await fetch(`/api/streaming/new?region=${region}`);
  if (!res.ok) throw new Error(`streaming-new ${region}: ${res.status}`);
  const data = (await res.json()) as { results: readonly TrendingMovie[] };
  writeCache(cacheKey, data.results);
  return data.results;
}

/** "More of what you like" rows — see /api/suggestions/taste. */
export async function fetchTasteMovies(
  genreIds: readonly number[],
  personIds: readonly number[],
): Promise<readonly TrendingMovie[]> {
  const query = new URLSearchParams();
  if (genreIds.length > 0) query.set("genres", genreIds.join(","));
  if (personIds.length > 0) query.set("people", personIds.join(","));
  const cacheKey = `taste:${query.toString()}`;
  const cached = readCache<readonly TrendingMovie[]>(
    cacheKey,
    MOVIE_CACHE_MAX_AGE_MS,
  );
  if (cached) return cached;

  const res = await fetch(`/api/suggestions/taste?${query}`);
  if (!res.ok) throw new Error(`taste ${query}: ${res.status}`);
  const data = (await res.json()) as { results: readonly TrendingMovie[] };
  writeCache(cacheKey, data.results);
  return data.results;
}

export interface CategoryPage {
  readonly movies: readonly TrendingMovie[];
  readonly totalPages: number;
}

/** One page of a genre (+ optional subcategory keyword) — see /api/suggestions/category. */
export async function fetchCategoryMovies(
  genreId: number,
  keywordId: number | null,
  decade: number | null,
  page: number,
): Promise<CategoryPage> {
  const query = new URLSearchParams({
    genre: String(genreId),
    page: String(page),
  });
  if (keywordId !== null) query.set("keyword", String(keywordId));
  if (decade !== null) query.set("decade", String(decade));
  const cacheKey = `category:${query.toString()}`;
  const cached = readCache<CategoryPage>(cacheKey, MOVIE_CACHE_MAX_AGE_MS);
  if (cached) return cached;

  const res = await fetch(`/api/suggestions/category?${query}`);
  if (!res.ok) throw new Error(`category ${query}: ${res.status}`);
  const data = (await res.json()) as CategoryPage;
  writeCache(cacheKey, data);
  return data;
}

/** One page of everything the given people worked on — see /api/people-movies. */
export async function fetchPeopleMovies(
  personIds: readonly number[],
  filters: {
    readonly genreId: number | null;
    readonly keywordId: number | null;
    readonly decade: number | null;
  },
  page: number,
): Promise<CategoryPage> {
  const query = new URLSearchParams({
    people: personIds.join(","),
    page: String(page),
  });
  if (filters.genreId !== null) query.set("genre", String(filters.genreId));
  if (filters.keywordId !== null) {
    query.set("keyword", String(filters.keywordId));
  }
  if (filters.decade !== null) query.set("decade", String(filters.decade));
  const cacheKey = `people-movies:${query.toString()}`;
  const cached = readCache<CategoryPage>(cacheKey, MOVIE_CACHE_MAX_AGE_MS);
  if (cached) return cached;

  const res = await fetch(`/api/people-movies?${query}`);
  if (!res.ok) throw new Error(`people-movies ${query}: ${res.status}`);
  const data = (await res.json()) as CategoryPage;
  writeCache(cacheKey, data);
  return data;
}

export async function fetchSimilarMovies(
  movieId: number,
): Promise<readonly TrendingMovie[]> {
  const cacheKey = `similar:${movieId}`;
  const cached = readCache<readonly TrendingMovie[]>(
    cacheKey,
    MOVIE_CACHE_MAX_AGE_MS,
  );
  if (cached) return cached;

  const res = await fetch(`/api/movie/${movieId}/similar`);
  if (!res.ok) return [];
  const data = (await res.json()) as { results: readonly TrendingMovie[] };
  writeCache(cacheKey, data.results);
  return data.results;
}
