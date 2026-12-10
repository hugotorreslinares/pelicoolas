export interface FilmographyMovie {
  readonly tmdbMovieId: number;
  readonly title: string;
  readonly posterPath: string | null;
  /** null when TMDB has no release date; always sorts last, never guessed */
  readonly releaseYear: number | null;
  /** Full "YYYY-MM-DD" from TMDB, null when unknown — needed for day-level matching ("on this day"), releaseYear alone isn't enough. */
  readonly releaseDate: string | null;
  readonly character: string | null;
  readonly voteAverage: number | null;
  /** TMDB genre ids (see `lib/tmdb/genres.ts`) — empty when TMDB returned none. */
  readonly genreIds: readonly number[];
}

/**
 * Also doubles as the TV trending summary shape (`mediaType: "tv"`) — same
 * fields fit both (title = show name, releaseYear = first-air year), and
 * splitting into a parallel TrendingTV type would just duplicate this for
 * no benefit. Absent `mediaType` means "movie", for backward compatibility
 * with every trending/similar/search-movie call site that predates TV
 * support.
 */
export interface TrendingMovie {
  readonly tmdbMovieId: number;
  readonly title: string;
  readonly posterPath: string | null;
  readonly releaseYear: number | null;
  readonly voteAverage: number | null;
  readonly genreIds: readonly number[];
  readonly mediaType?: "movie" | "tv";
}

export interface CastMember {
  readonly personId: number;
  readonly name: string;
  readonly character: string | null;
  readonly profilePath: string | null;
}

/** IMDb/Rotten Tomatoes/Metacritic scores from OMDb — TMDB has no equivalent. */
export interface ExternalRatings {
  readonly imdb: string | null;
  readonly rottenTomatoes: string | null;
  readonly metacritic: string | null;
}

export interface WatchProviderOption {
  readonly providerId: number;
  readonly providerName: string;
  readonly logoPath: string | null;
}

/**
 * Where to watch, for the viewer's region (see `lib/region.ts`) — from
 * TMDB's JustWatch-sourced `/watch/providers` data. Null when TMDB has
 * nothing for this title in that region (common outside the US/a handful
 * of big markets) — not an error, just nothing to show.
 */
export interface WatchProviders {
  /** TMDB's own JustWatch attribution page for this title. */
  readonly link: string;
  readonly flatrate: readonly WatchProviderOption[];
  readonly rent: readonly WatchProviderOption[];
  readonly buy: readonly WatchProviderOption[];
  readonly free: readonly WatchProviderOption[];
  readonly ads: readonly WatchProviderOption[];
}

export interface ClipVideo {
  readonly key: string;
  readonly name: string;
  readonly type: string;
}

export interface CrewMember {
  readonly personId: number;
  readonly name: string;
  /** TMDB job label, e.g. "Director", "Screenplay", "Original Music Composer", "Creator". */
  readonly job: string;
}

export interface MovieDetails {
  readonly id: number;
  readonly title: string;
  readonly posterPath: string | null;
  readonly backdropPath: string | null;
  /** YouTube video key of the best official trailer, if TMDB lists one. */
  readonly trailerKey: string | null;
  /** Up to 12 backdrop stills and 8 extra YouTube clips (teasers, featurettes…). */
  readonly stills: readonly string[];
  readonly keywords: readonly { readonly id: number; readonly name: string }[];
  readonly clips: readonly ClipVideo[];
  /** The saga/collection this movie belongs to, if any. */
  readonly collection: { readonly id: number; readonly name: string } | null;
  readonly releaseYear: number | null;
  /** Full TMDB release date (YYYY-MM-DD) — structured data wants more than the year. */
  readonly releaseDate: string | null;
  readonly overview: string | null;
  readonly runtimeMinutes: number | null;
  readonly voteAverage: number | null;
  /** How many votes back `voteAverage` — Google ignores a rating without a count. */
  readonly voteCount: number | null;
  /**
   * Title in the visitor's language when it differs from `title`. `title`
   * stays the original so records saved to lists don't mix languages.
   */
  readonly localizedTitle: string | null;
  readonly genres: readonly string[];
  /** Same genres as `genres`, as TMDB ids — for filtering (see `lib/tmdb/genres.ts`) rather than display. */
  readonly genreIds: readonly number[];
  readonly cast: readonly CastMember[];
  /** Key crew (director/writers/composer, or a show's creators). */
  readonly crew: readonly CrewMember[];
  /** null when TMDB has no imdb_id for this movie, or OMDb has nothing/is unreachable — never blocks the rest of the details. */
  readonly externalRatings: ExternalRatings | null;
  readonly watchProviders: WatchProviders | null;
}

/**
 * A TV show has no single "runtime" the way a movie does — seasonCount/
 * episodeCount stand in for it in the details dialog's subtitle line.
 * Otherwise mirrors MovieDetails field-for-field so MovieDetailsDialog can
 * adapt to either with one small mapping function rather than a second
 * dialog component.
 */
export interface TVDetails {
  readonly id: number;
  readonly title: string;
  readonly posterPath: string | null;
  readonly backdropPath: string | null;
  /** YouTube video key of the best official trailer, if TMDB lists one. */
  readonly trailerKey: string | null;
  /** Up to 12 backdrop stills and 8 extra YouTube clips (teasers, featurettes…). */
  readonly stills: readonly string[];
  readonly clips: readonly ClipVideo[];
  readonly releaseYear: number | null;
  /** First air date (YYYY-MM-DD). */
  readonly releaseDate: string | null;
  readonly overview: string | null;
  readonly seasonCount: number | null;
  readonly episodeCount: number | null;
  readonly voteAverage: number | null;
  readonly voteCount: number | null;
  /** See MovieDetails.localizedTitle. */
  readonly localizedTitle: string | null;
  readonly genres: readonly string[];
  readonly genreIds: readonly number[];
  readonly cast: readonly CastMember[];
  /** Key crew (director/writers/composer, or a show's creators). */
  readonly crew: readonly CrewMember[];
  readonly externalRatings: ExternalRatings | null;
  readonly watchProviders: WatchProviders | null;
}
