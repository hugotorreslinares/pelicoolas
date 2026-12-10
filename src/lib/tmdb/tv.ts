import { tmdbFetch } from "./client";
import { getExternalRatings } from "@/lib/omdb";
import {
  tmdbSearchTVResponseSchema,
  tmdbTrendingTVResponseSchema,
  tmdbTVDetailsResponseSchema,
} from "@/types/tmdb";
import type { TrendingMovie, TVDetails } from "@/types/movie";
import {
  pickClips,
  pickStills,
  pickTrailerKey,
  toReleaseYear,
  toWatchProviders,
} from "./movies";
import { tmdbLanguageTag, type TmdbLanguage } from "./language";

const TRENDING_LIMIT = 10;

export async function getTrendingTV(): Promise<readonly TrendingMovie[]> {
  const data = await tmdbFetch(
    "/trending/tv/week",
    tmdbTrendingTVResponseSchema,
  );
  return data.results.slice(0, TRENDING_LIMIT).map((show) => ({
    tmdbMovieId: show.id,
    title: show.name,
    posterPath: show.poster_path,
    releaseYear: toReleaseYear(show.first_air_date),
    voteAverage: show.vote_average ?? null,
    genreIds: show.genre_ids ?? [],
    mediaType: "tv" as const,
  }));
}

export async function searchTV(
  query: string,
): Promise<readonly TrendingMovie[]> {
  const data = await tmdbFetch("/search/tv", tmdbSearchTVResponseSchema, {
    query,
    include_adult: "false",
  });
  return data.results.map((show) => ({
    tmdbMovieId: show.id,
    title: show.name,
    posterPath: show.poster_path,
    releaseYear: toReleaseYear(show.first_air_date),
    voteAverage: show.vote_average ?? null,
    genreIds: show.genre_ids ?? [],
    mediaType: "tv" as const,
  }));
}

/** What's trending today (not the weekly list the home uses). */
export async function getTrendingTVToday(): Promise<readonly TrendingMovie[]> {
  const data = await tmdbFetch(
    "/trending/tv/day",
    tmdbTrendingTVResponseSchema,
  );
  return data.results.slice(0, 18).map((show) => ({
    tmdbMovieId: show.id,
    title: show.name,
    posterPath: show.poster_path,
    releaseYear: toReleaseYear(show.first_air_date),
    voteAverage: show.vote_average ?? null,
    genreIds: show.genre_ids ?? [],
    mediaType: "tv" as const,
  }));
}

/** TMDB's recommendations for a show (empty list when it has none). */
export async function getRecommendedTV(
  tvId: number,
): Promise<readonly TrendingMovie[]> {
  const data = await tmdbFetch(
    `/tv/${tvId}/recommendations`,
    tmdbTrendingTVResponseSchema,
  );
  return data.results.slice(0, 12).map((show) => ({
    tmdbMovieId: show.id,
    title: show.name,
    posterPath: show.poster_path,
    releaseYear: toReleaseYear(show.first_air_date),
    voteAverage: show.vote_average ?? null,
    genreIds: show.genre_ids ?? [],
    mediaType: "tv" as const,
  }));
}

const POPULAR_TV_PAGES = 10; // mirrors getPopularMovieIds/getPopularPersonIds

export async function getPopularTVIds(): Promise<readonly number[]> {
  const pages = await Promise.all(
    Array.from({ length: POPULAR_TV_PAGES }, (_, i) =>
      tmdbFetch("/tv/popular", tmdbTrendingTVResponseSchema, {
        page: String(i + 1),
      }),
    ),
  );
  return [...new Set(pages.flatMap((p) => p.results.map((r) => r.id)))];
}

const CAST_LIMIT = 10;

export async function getTVDetails(
  tvId: number,
  region: string,
  language: TmdbLanguage = "en",
): Promise<TVDetails> {
  // Same split as getMovieDetails: English rich call + a plain localized one.
  const [data, localized] = await Promise.all([
    tmdbFetch(`/tv/${tvId}`, tmdbTVDetailsResponseSchema, {
      append_to_response: "credits,external_ids,watch/providers,videos,images",
      include_image_language: "en,null",
      include_video_language: "en,es",
    }),
    language === "en"
      ? Promise.resolve(null)
      : tmdbFetch(`/tv/${tvId}`, tmdbTVDetailsResponseSchema, {
          language: tmdbLanguageTag(language),
        }),
  ]);

  const externalRatings = await getExternalRatings(data.external_ids?.imdb_id);

  return {
    id: data.id,
    title: data.name,
    posterPath: data.poster_path,
    backdropPath: data.backdrop_path ?? null,
    trailerKey: pickTrailerKey(data.videos?.results),
    stills: pickStills(data.images?.backdrops),
    clips: pickClips(data.videos?.results),
    releaseYear: toReleaseYear(data.first_air_date),
    releaseDate: data.first_air_date || null,
    overview: localized?.overview || data.overview,
    voteCount: data.vote_count ?? null,
    localizedTitle:
      localized && localized.name !== data.name ? localized.name : null,
    seasonCount: data.number_of_seasons ?? null,
    episodeCount: data.number_of_episodes ?? null,
    voteAverage: data.vote_average ?? null,
    genres: (localized?.genres ?? data.genres).map((g) => g.name),
    genreIds: data.genres.map((g) => g.id),
    crew: (data.created_by ?? []).map((c) => ({
      personId: c.id,
      name: c.name,
      job: "Creator",
    })),
    cast: (data.credits?.cast ?? []).slice(0, CAST_LIMIT).map((c) => ({
      personId: c.id,
      name: c.name,
      character: c.character ?? null,
      profilePath: c.profile_path,
    })),
    externalRatings,
    watchProviders: toWatchProviders(data, region),
  };
}
