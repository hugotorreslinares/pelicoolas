import { Fragment, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CompassIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { SignInHero } from "@/components/auth/SignInHero";
import { MovieDetailsDialog } from "./MovieDetailsDialog";
import { CatalogRail } from "./CatalogRail";
import { TrendingCard } from "./TrendingSlider";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/hooks/useAuth";
import { useIgnored } from "@/lib/hooks/useIgnored";
import { useProfileLists } from "@/lib/hooks/useProfileLists";
import { ignoreMovie, unignoreMovie } from "@/lib/firebase/firestore";
import {
  fetchCategoryMovies,
  fetchMovieCandidates,
  fetchNewOnStreaming,
  fetchTasteMovies,
} from "@/lib/movieData";
import {
  SUGGESTION_CATEGORIES,
  SUGGESTION_DECADES,
  categoryLabel,
  findSuggestionCategory,
  genreLabel,
  parseSuggestionSelection,
  subcategoryLabel,
  suggestionSelectionToSearch,
  type SuggestionSelection,
} from "@/lib/suggestionCategories";
import { TRAIL_REFRESH_EVENT } from "@/lib/navTrail";
import {
  buildTasteProfile,
  matchingGenres,
  topGenres,
} from "@/lib/tasteProfile";
import {
  MIN_SEEDS_FOR_SUGGESTIONS,
  PAGE_MOVIE_LIMIT,
  PAGE_SEED_LIMIT,
  buildRails,
  pickSeeds,
  type SuggestionRail,
  withoutKnown,
} from "@/lib/suggestions";
import { getDictionary, type Locale } from "@/i18n";
import type {
  FollowedPerson,
  IgnoredMovie,
  SeenMovie,
  WatchlistMovie,
} from "@/types/filmography";
import type { TrendingMovie } from "@/types/movie";

interface SuggestionsPageProps {
  readonly locale: Locale;
}

export function SuggestionsPage({ locale }: SuggestionsPageProps) {
  const t = getDictionary(locale).suggestions;
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="space-y-3 text-center">
        <h1 className="sr-only">{t.heading}</h1>
        <Skeleton className="mx-auto h-7 w-32" />
        <Skeleton className="mx-auto h-5 w-56" />
      </div>
    );
  }
  if (!user) return <SignInHero locale={locale} section="suggestions" />;
  return <SuggestionsGrid userId={user.uid} locale={locale} />;
}

interface Known {
  readonly seen: readonly SeenMovie[];
  readonly watchlist: readonly WatchlistMovie[];
  readonly ignored: readonly IgnoredMovie[];
  readonly followedPeople: readonly FollowedPerson[];
}

function SuggestionsGrid({
  userId,
  locale,
}: {
  readonly userId: string;
  readonly locale: Locale;
}) {
  const t = getDictionary(locale).suggestions;
  const lists = useProfileLists(userId);
  const ignored = useIgnored(userId);
  const [selection, setSelection] = useState<SuggestionSelection>(() =>
    // Reopens the view a visitor left (the URL carries it); the grid only
    // renders client-side, after auth, so reading location here is safe.
    parseSuggestionSelection(location.search),
  );
  const [openId, setOpenId] = useState<number | null>(null);

  async function handleIgnore(movie: TrendingMovie) {
    try {
      await ignoreMovie(userId, {
        tmdbId: movie.tmdbMovieId,
        title: movie.title,
        genreIds: movie.genreIds,
      });
      toast(t.ignored(movie.title), {
        action: {
          label: t.undo,
          onClick: () => void unignoreMovie(userId, movie.tmdbMovieId),
        },
      });
    } catch (error) {
      console.error("ignoreMovie failed", error);
      toast.error(t.ignoreFailed);
    }
  }

  const known: Known | null =
    lists && ignored
      ? {
          seen: lists.seen,
          watchlist: lists.watchlist,
          ignored,
          followedPeople: lists.followedPeople,
        }
      : null;
  // Keep the URL and tab title in step with the view, so the trail of
  // visited pages can link straight back to it.
  useEffect(() => {
    const search = suggestionSelectionToSearch(selection);
    history.replaceState(null, "", `${location.pathname}${search}`);
    const genre =
      selection.genreId === null
        ? null
        : findSuggestionCategory(selection.genreId);
    const sub = genre?.subs.find((x) => x.keywordId === selection.keywordId);
    document.title = [
      t.heading,
      genre && categoryLabel(genre, locale),
      sub && subcategoryLabel(sub, locale),
    ]
      .filter(Boolean)
      .join(" · ")
      .concat(" — Pelicoolas");
    window.dispatchEvent(new Event(TRAIL_REFRESH_EVENT));
  }, [selection, locale, t.heading]);

  const category =
    selection.genreId === null
      ? undefined
      : findSuggestionCategory(selection.genreId);

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl font-medium">{t.heading}</h1>

      <nav aria-label={t.categoriesLabel} className="space-y-3">
        <div className={cn("flex gap-1 border-b", WRAP_ROW)}>
          <Tab
            selected={selection.genreId === null}
            onClick={() =>
              setSelection((prev) => ({
                ...prev,
                genreId: null,
                keywordId: null,
              }))
            }
          >
            {t.forYou}
          </Tab>
          {SUGGESTION_CATEGORIES.map((c) => (
            <Tab
              key={c.genreId}
              selected={selection.genreId === c.genreId}
              onClick={() =>
                setSelection((prev) => ({
                  ...prev,
                  genreId: c.genreId,
                  keywordId: null,
                }))
              }
            >
              {categoryLabel(c, locale)}
            </Tab>
          ))}
        </div>
        {category && (
          <div
            role="group"
            aria-label={t.subcategoriesLabel(categoryLabel(category, locale))}
            className={cn("flex gap-2", WRAP_ROW)}
          >
            <SubChip
              selected={selection.keywordId === null}
              onClick={() =>
                setSelection((prev) => ({
                  ...prev,
                  genreId: category.genreId,
                  keywordId: null,
                }))
              }
            >
              {t.allSubcategories}
            </SubChip>
            {category.subs.map((sub) => (
              <SubChip
                key={sub.keywordId}
                selected={selection.keywordId === sub.keywordId}
                onClick={() =>
                  setSelection((prev) => ({
                    ...prev,
                    genreId: category.genreId,
                    keywordId: sub.keywordId,
                  }))
                }
              >
                {subcategoryLabel(sub, locale)}
              </SubChip>
            ))}
          </div>
        )}
        {category && (
          <DecadePicker
            locale={locale}
            decade={selection.decade}
            onChange={(decade) => setSelection((prev) => ({ ...prev, decade }))}
          />
        )}
      </nav>

      {selection.genreId === null ? (
        <ForYouMovies
          known={known}
          locale={locale}
          onIgnore={handleIgnore}
          onOpen={setOpenId}
        />
      ) : (
        <CategoryMovies
          // Remount per selection: fresh page counter and list.
          key={`${selection.genreId}:${selection.keywordId}:${selection.decade}`}
          genreId={selection.genreId}
          keywordId={selection.keywordId}
          decade={selection.decade}
          known={known}
          locale={locale}
          onIgnore={handleIgnore}
          onOpen={setOpenId}
        />
      )}

      {openId !== null && (
        <MovieDetailsDialog
          movieId={openId}
          mediaType="movie"
          open
          onOpenChange={(open) => !open && setOpenId(null)}
        />
      )}
    </div>
  );
}

// One-line, swipeable rows. The mask fades the clipped right edge so a
// cut-off item reads as "more this way" instead of a layout bug.
const SCROLL_ROW =
  "overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)]";

// Tabs and subcategories: on desktop they wrap onto as many rows as needed so
// every option is visible; on phones they stay one swipeable row.
const WRAP_ROW =
  "md:flex-wrap max-md:overflow-x-auto max-md:[-ms-overflow-style:none] max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden max-md:[mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)]";

function Tab({
  selected,
  onClick,
  children,
}: {
  readonly selected: boolean;
  readonly onClick: () => void;
  readonly children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "focus-ring relative h-10 shrink-0 rounded-md px-3 text-sm whitespace-nowrap transition-colors duration-150",
        selected
          ? "font-medium text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-primary"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

/** Segmented "All years / 80s / 90s…" control — quieter than the chips above it. */
function DecadePicker({
  locale,
  decade,
  onChange,
}: {
  readonly locale: Locale;
  readonly decade: number | null;
  readonly onChange: (decade: number | null) => void;
}) {
  const t = getDictionary(locale).suggestions;
  const options: readonly { value: number | null; label: string }[] = [
    { value: null, label: t.allDecades },
    ...SUGGESTION_DECADES.map((d) => ({ value: d, label: t.decadeLabel(d) })),
  ];
  return (
    <div
      role="group"
      aria-label={t.decadesLabel}
      className={cn("flex", SCROLL_ROW)}
    >
      <div className="inline-flex shrink-0 gap-0.5 rounded-lg bg-muted p-0.5">
        {options.map((option) => (
          <button
            key={option.value ?? "all"}
            type="button"
            aria-pressed={decade === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "focus-ring h-7 rounded-md px-3 text-[13px] whitespace-nowrap transition-colors duration-150",
              decade === option.value
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function SubChip({
  selected,
  onClick,
  children,
}: {
  readonly selected: boolean;
  readonly onClick: () => void;
  readonly children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "focus-ring h-8 shrink-0 rounded-md px-3 text-[13px] whitespace-nowrap transition-colors duration-150",
        selected
          ? "bg-foreground text-background"
          : "bg-muted text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

interface CardProps {
  readonly locale: Locale;
  readonly onIgnore: (movie: TrendingMovie) => Promise<void>;
  readonly onOpen: (movieId: number) => void;
}

function MovieGrid({
  movies,
  locale,
  onIgnore,
  onOpen,
}: CardProps & { readonly movies: readonly TrendingMovie[] }) {
  return (
    <div className={GRID_CLASS}>
      {movies.map((movie, index) => (
        <TrendingCard
          key={movie.tmdbMovieId}
          locale={locale}
          item={movie}
          eager={index < 6}
          className="w-full"
          quiet
          onIgnore={() => void onIgnore(movie)}
          onOpen={() => onOpen(movie.tmdbMovieId)}
        />
      ))}
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className={GRID_CLASS}>
      {Array.from({ length: 12 }, (_, i) => (
        <Skeleton key={i} className="aspect-2/3 w-full rounded-lg" />
      ))}
    </div>
  );
}

/** Taste-based list: recommendations/similar of the user's top favourites. */
function ForYouMovies({
  known,
  locale,
  onIgnore,
  onOpen,
}: CardProps & { readonly known: Known | null }) {
  const t = getDictionary(locale).suggestions;
  const [candidates, setCandidates] = useState<ReadonlyMap<
    number,
    readonly TrendingMovie[]
  > | null>(null);
  const [failed, setFailed] = useState(false);
  const [streaming, setStreaming] = useState<readonly TrendingMovie[]>([]);
  const [genreRail, setGenreRail] = useState<readonly TrendingMovie[]>([]);
  const [peopleRail, setPeopleRail] = useState<readonly TrendingMovie[]>([]);

  const profile = useMemo(
    () =>
      known
        ? buildTasteProfile(known.seen, known.watchlist, known.ignored)
        : null,
    [known],
  );
  // The user's two best-liked genres and up to five followed people, as
  // stable keys so the rows refetch only when the taste really changes.
  const favoriteGenres = useMemo(
    () => (profile ? topGenres(profile, FAVORITE_GENRE_COUNT) : []),
    [profile],
  );
  const genreKey = favoriteGenres.join(",");
  const followedIds = (known?.followedPeople ?? [])
    .slice(0, FOLLOWED_PEOPLE_COUNT)
    .map((p) => p.tmdbId);
  const peopleKey = followedIds.join(",");

  const seeds = known ? pickSeeds(known.seen, PAGE_SEED_LIMIT) : [];
  // Refetch only when the set of seeds changes, not on every Firestore echo.
  const seedKey = seeds.map((s) => s.tmdbId).join(",");

  useEffect(() => {
    if (seeds.length < MIN_SEEDS_FOR_SUGGESTIONS) return;
    let cancelled = false;
    setFailed(false);
    void Promise.allSettled(
      seeds.map(async (seed) => [
        seed.tmdbId,
        await fetchMovieCandidates(seed.tmdbId),
      ]),
    ).then((results) => {
      if (cancelled) return;
      // One seed failing shouldn't hide the rest; only all failing is an error.
      const ok = results.flatMap((r) =>
        r.status === "fulfilled"
          ? [r.value as [number, readonly TrendingMovie[]]]
          : [],
      );
      if (ok.length === 0) setFailed(true);
      else setCandidates(new Map(ok));
    });
    return () => {
      cancelled = true;
    };
    // seedKey already encodes `seeds`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedKey]);

  // A nice-to-have row: a failure is logged but never blocks the rest.
  useEffect(() => {
    let cancelled = false;
    fetchNewOnStreaming()
      .then((movies) => !cancelled && setStreaming(movies))
      .catch((error: unknown) =>
        console.error("fetchNewOnStreaming failed", error),
      );
    return () => {
      cancelled = true;
    };
  }, []);

  // Both are nice-to-have rows: failures are logged, never shown.
  useEffect(() => {
    if (favoriteGenres.length === 0) return;
    let cancelled = false;
    fetchTasteMovies(favoriteGenres, [])
      .then((movies) => !cancelled && setGenreRail(movies))
      .catch((error: unknown) =>
        console.error("fetchTasteMovies (genres) failed", error),
      );
    return () => {
      cancelled = true;
    };
    // genreKey already encodes `favoriteGenres`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [genreKey]);

  useEffect(() => {
    if (followedIds.length === 0) return;
    let cancelled = false;
    fetchTasteMovies([], followedIds)
      .then((movies) => !cancelled && setPeopleRail(movies))
      .catch((error: unknown) =>
        console.error("fetchTasteMovies (people) failed", error),
      );
    return () => {
      cancelled = true;
    };
    // peopleKey already encodes `followedIds`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peopleKey]);

  const newOnStreaming = useMemo(
    () =>
      known
        ? withoutKnown(
            streaming,
            known.seen,
            known.watchlist,
            known.ignored,
          ).slice(0, STREAMING_RAIL_SIZE)
        : [],
    [known, streaming],
  );

  // Seen/watchlist are applied here (not at fetch time), so a movie
  // disappears from its row the moment the user marks or saves it.
  const rails = useMemo(
    () =>
      known && candidates
        ? buildRails(
            candidates,
            seeds,
            known.seen,
            known.watchlist,
            known.ignored,
            PAGE_MOVIE_LIMIT,
            profile ?? undefined,
          )
        : [],
    // seedKey already encodes `seeds`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [known, candidates, seedKey, profile],
  );

  // Extra rows: unseen/unsaved only, and nothing already in the top row.
  const topIds = new Set(rails[0]?.movies.map((m) => m.tmdbMovieId));
  const extraRow = (movies: readonly TrendingMovie[]) =>
    known
      ? withoutKnown(movies, known.seen, known.watchlist, known.ignored)
          .filter((m) => !topIds.has(m.tmdbMovieId))
          .slice(0, EXTRA_RAIL_SIZE)
      : [];
  const genreNames = favoriteGenres
    .map((id) => genreLabel(id, locale))
    .filter((n): n is string => n !== undefined)
    .join(` ${t.and} `);
  const extraRails: readonly SuggestionRail[] = [
    { id: "streaming", movies: newOnStreaming },
    {
      id: "genres",
      title: t.moreOfGenres(genreNames),
      movies: extraRow(genreRail),
    },
    { id: "people", title: t.fromFollowed, movies: extraRow(peopleRail) },
  ].filter((r) => r.movies.length >= MIN_EXTRA_RAIL);

  // "Because you like Horror and Mystery" under a card.
  const reasonFor = (movie: TrendingMovie): string | undefined => {
    if (!profile) return undefined;
    const names = matchingGenres(movie.genreIds, profile)
      .map((id) => genreLabel(id, locale))
      .filter((n): n is string => n !== undefined);
    return names.length > 0
      ? t.reasonGenres(names.join(` ${t.and} `))
      : undefined;
  };

  if (known && seeds.length < MIN_SEEDS_FOR_SUGGESTIONS) {
    return (
      <EmptyState
        icon={CompassIcon}
        title={t.notEnoughHeading}
        body={t.notEnoughBody(MIN_SEEDS_FOR_SUGGESTIONS)}
      >
        <Button render={<a href="/search" />}>
          {getDictionary(locale).common.search}
        </Button>
      </EmptyState>
    );
  }
  if (failed) {
    return <p className="text-center text-muted-foreground">{t.couldntLoad}</p>;
  }
  if (!known || !candidates) return <GridSkeleton />;

  return (
    <div className="space-y-8">
      {rails.map((rail, index) => (
        <Fragment key={rail.id}>
          <MovieRail
            rail={rail}
            locale={locale}
            reasonFor={reasonFor}
            onIgnore={onIgnore}
            onOpen={onOpen}
          />
          {index === 0 &&
            extraRails.map((extra) => (
              <MovieRail
                key={extra.id}
                rail={extra}
                locale={locale}
                reasonFor={extra.id === "people" ? undefined : reasonFor}
                onIgnore={onIgnore}
                onOpen={onOpen}
              />
            ))}
        </Fragment>
      ))}
    </div>
  );
}

function MovieRail({
  rail,
  locale,
  reasonFor,
  onIgnore,
  onOpen,
}: CardProps & {
  readonly rail: SuggestionRail;
  readonly reasonFor?: (movie: TrendingMovie) => string | undefined;
}) {
  const t = getDictionary(locale).suggestions;
  const title =
    rail.title ??
    (rail.id === "top"
      ? t.picksRail
      : rail.id === "streaming"
        ? t.newOnStreaming
        : rail.seedTitle
          ? t.becauseYouWatched(rail.seedTitle)
          : t.moreRail);
  return (
    <CatalogRail locale={locale} title={title}>
      {rail.movies.map((movie, index) => (
        <TrendingCard
          key={movie.tmdbMovieId}
          locale={locale}
          item={movie}
          eager={rail.id === "top" && index < 6}
          className={RAIL_CARD_CLASS}
          quiet
          // Seed rows already say why in their title.
          reason={rail.seedTitle ? undefined : reasonFor?.(movie)}
          onIgnore={() => void onIgnore(movie)}
          onOpen={() => onOpen(movie.tmdbMovieId)}
        />
      ))}
    </CatalogRail>
  );
}

/** A genre (optionally narrowed to a subcategory), page by page. */
function CategoryMovies({
  genreId,
  keywordId,
  decade,
  known,
  locale,
  onIgnore,
  onOpen,
}: CardProps & {
  readonly genreId: number;
  readonly keywordId: number | null;
  readonly decade: number | null;
  readonly known: Known | null;
}) {
  const t = getDictionary(locale).suggestions;
  const [pages, setPages] = useState<readonly (readonly TrendingMovie[])[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    fetchCategoryMovies(genreId, keywordId, decade, page)
      .then((result) => {
        if (cancelled) return;
        setPages((prev) => [...prev, result.movies]);
        setTotalPages(result.totalPages);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("fetchCategoryMovies failed", error);
        setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [genreId, keywordId, decade, page]);

  const movies = useMemo(() => {
    if (!known) return [];
    const unique = new Map<number, TrendingMovie>();
    for (const m of pages.flat()) unique.set(m.tmdbMovieId, m);
    return withoutKnown(
      [...unique.values()],
      known.seen,
      known.watchlist,
      known.ignored,
    );
  }, [pages, known]);

  if (failed && pages.length === 0) {
    return <p className="text-center text-muted-foreground">{t.couldntLoad}</p>;
  }
  if (!known || (loading && pages.length === 0)) return <GridSkeleton />;

  const hasMore = page < totalPages;

  return (
    <div className="space-y-4">
      {movies.length > 0 ? (
        <>
          <p className="text-sm text-muted-foreground">
            {t.categoryCount(movies.length)}
          </p>
          <MovieGrid
            movies={movies}
            locale={locale}
            onIgnore={onIgnore}
            onOpen={onOpen}
          />
        </>
      ) : (
        !loading && (
          <p className="text-center text-muted-foreground">
            {decade === null ? t.categoryEmpty : t.categoryEmptyDecade}
          </p>
        )
      )}
      {failed && (
        <p className="text-center text-sm text-muted-foreground">
          {t.couldntLoad}
        </p>
      )}
      {hasMore && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            disabled={loading}
            onClick={() => setPage((p) => p + 1)}
          >
            {t.loadMore}
          </Button>
        </div>
      )}
    </div>
  );
}

const STREAMING_RAIL_SIZE = 14;
const EXTRA_RAIL_SIZE = 14;
const MIN_EXTRA_RAIL = 4;
const FAVORITE_GENRE_COUNT = 2;
const FOLLOWED_PEOPLE_COUNT = 5;

const RAIL_CARD_CLASS = "w-36 shrink-0 snap-start sm:w-40 lg:w-44";

const GRID_CLASS =
  "grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6";
