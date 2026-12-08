import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CompassIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { SignInHero } from "@/components/auth/SignInHero";
import { MovieDetailsDialog } from "./MovieDetailsDialog";
import { TrendingCard } from "./TrendingSlider";
import { useAuth } from "@/lib/hooks/useAuth";
import { useIgnored } from "@/lib/hooks/useIgnored";
import { useProfileLists } from "@/lib/hooks/useProfileLists";
import { ignoreMovie, unignoreMovie } from "@/lib/firebase/firestore";
import { fetchCategoryMovies, fetchMovieCandidates } from "@/lib/movieData";
import {
  SUGGESTION_CATEGORIES,
  categoryLabel,
  findSuggestionCategory,
  subcategoryLabel,
} from "@/lib/suggestionCategories";
import {
  MIN_SEEDS_FOR_SUGGESTIONS,
  PAGE_MOVIE_LIMIT,
  PAGE_SEED_LIMIT,
  pickSeeds,
  rankMovies,
  withoutKnown,
} from "@/lib/suggestions";
import { getDictionary, type Locale } from "@/i18n";
import type {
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

interface Selection {
  /** null = "For you", the personalised list. */
  readonly genreId: number | null;
  readonly keywordId: number | null;
}

interface Known {
  readonly seen: readonly SeenMovie[];
  readonly watchlist: readonly WatchlistMovie[];
  readonly ignored: readonly IgnoredMovie[];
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
  const [selection, setSelection] = useState<Selection>({
    genreId: null,
    keywordId: null,
  });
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
      ? { seen: lists.seen, watchlist: lists.watchlist, ignored }
      : null;
  const category =
    selection.genreId === null
      ? undefined
      : findSuggestionCategory(selection.genreId);

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold tracking-tight">
        {t.heading}
      </h1>

      <nav aria-label={t.categoriesLabel} className="space-y-3">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <Chip
            selected={selection.genreId === null}
            onClick={() => setSelection({ genreId: null, keywordId: null })}
          >
            {t.forYou}
          </Chip>
          {SUGGESTION_CATEGORIES.map((c) => (
            <Chip
              key={c.genreId}
              selected={selection.genreId === c.genreId}
              onClick={() =>
                setSelection({ genreId: c.genreId, keywordId: null })
              }
            >
              {categoryLabel(c, locale)}
            </Chip>
          ))}
        </div>
        {category && (
          <div
            role="group"
            aria-label={t.subcategoriesLabel(categoryLabel(category, locale))}
            className="flex flex-wrap gap-2"
          >
            <Chip
              small
              selected={selection.keywordId === null}
              onClick={() =>
                setSelection({ genreId: category.genreId, keywordId: null })
              }
            >
              {t.allSubcategories}
            </Chip>
            {category.subs.map((sub) => (
              <Chip
                key={sub.keywordId}
                small
                selected={selection.keywordId === sub.keywordId}
                onClick={() =>
                  setSelection({
                    genreId: category.genreId,
                    keywordId: sub.keywordId,
                  })
                }
              >
                {subcategoryLabel(sub, locale)}
              </Chip>
            ))}
          </div>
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
          key={`${selection.genreId}:${selection.keywordId}`}
          genreId={selection.genreId}
          keywordId={selection.keywordId}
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

function Chip({
  selected,
  small = false,
  onClick,
  children,
}: {
  readonly selected: boolean;
  readonly small?: boolean;
  readonly onClick: () => void;
  readonly children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      size={small ? "sm" : "default"}
      variant={selected ? "default" : "outline"}
      aria-pressed={selected}
      onClick={onClick}
    >
      {children}
    </Button>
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
    <div className={`stagger-in ${GRID_CLASS}`}>
      {movies.map((movie, index) => (
        <TrendingCard
          key={movie.tmdbMovieId}
          locale={locale}
          item={movie}
          eager={index < 6}
          className="w-full"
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

  // Seen/watchlist are applied here (not at fetch time), so a movie
  // disappears from the grid the moment the user marks or saves it.
  const movies = useMemo(
    () =>
      known && candidates
        ? rankMovies(
            candidates,
            known.seen,
            known.watchlist,
            PAGE_MOVIE_LIMIT,
            known.ignored,
          )
        : [],
    [known, candidates],
  );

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
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{t.count(movies.length)}</p>
      <MovieGrid
        movies={movies}
        locale={locale}
        onIgnore={onIgnore}
        onOpen={onOpen}
      />
    </div>
  );
}

/** A genre (optionally narrowed to a subcategory), page by page. */
function CategoryMovies({
  genreId,
  keywordId,
  known,
  locale,
  onIgnore,
  onOpen,
}: CardProps & {
  readonly genreId: number;
  readonly keywordId: number | null;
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
    fetchCategoryMovies(genreId, keywordId, page)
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
  }, [genreId, keywordId, page]);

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
          <p className="text-center text-muted-foreground">{t.categoryEmpty}</p>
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

const GRID_CLASS =
  "grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6";
