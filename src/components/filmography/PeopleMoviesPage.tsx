import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, UsersIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { SignInHero } from "@/components/auth/SignInHero";
import { CategoryFilters, SubChip } from "./CategoryFilters";
import { GRID_CLASS, GridSkeleton } from "./SuggestionsPage";
import { MovieDetailsDialog } from "./MovieDetailsDialog";
import { TrendingCard } from "./TrendingSlider";
import { useAuth } from "@/lib/hooks/useAuth";
import { useProfileLists } from "@/lib/hooks/useProfileLists";
import { fetchPeopleMovies, type CategoryPage } from "@/lib/movieData";
import {
  categoryLabel,
  findSuggestionCategory,
  subcategoryLabel,
  type SuggestionSelection,
} from "@/lib/suggestionCategories";
import {
  pageWindow,
  parsePeopleMoviesView,
  peopleMoviesViewToSearch,
} from "@/lib/peopleMovies";
import { TRAIL_REFRESH_EVENT } from "@/lib/navTrail";
import { cn } from "@/lib/utils";
import type { TrendingMovie } from "@/types/movie";
import { getDictionary, type Locale } from "@/i18n";

// The endpoint takes at most this many people; the oldest follows win.
const MAX_PEOPLE = 100;
// TMDB won't page past 500.
const MAX_PAGE = 500;
// "Only unseen" can't be filtered by TMDB, so each "load more" reads TMDB pages
// until it has this many new movies, or this many pages, whichever comes first.
const UNSEEN_BATCH = 20;
const UNSEEN_MAX_FETCHES = 5;

interface UnseenState {
  readonly movies: readonly TrendingMovie[];
  readonly nextPage: number;
  readonly totalPages: number;
  readonly loading: boolean;
  readonly failed: boolean;
}

const UNSEEN_INITIAL: UnseenState = {
  movies: [],
  nextPage: 1,
  totalPages: 1,
  // Starts "loading" so the first render shows the skeleton, not an empty list.
  loading: true,
  failed: false,
};

/**
 * Movies of the followed people the user hasn't watched, accumulated page by
 * page. The seen set is read when a page arrives, not on every render, so
 * marking a card as watched doesn't make it vanish under the cursor.
 */
function useUnseenMovies(
  active: boolean,
  personIds: readonly number[],
  selection: SuggestionSelection,
  seenIds: ReadonlySet<number>,
) {
  const [state, setState] = useState<UnseenState>(UNSEEN_INITIAL);
  const seenRef = useRef(seenIds);
  seenRef.current = seenIds;
  const latest = useRef(0);
  const { genreId, keywordId, decade } = selection;
  const peopleKey = personIds.join(",");

  const loadFrom = useCallback(
    async (start: number, base: readonly TrendingMovie[]) => {
      const id = ++latest.current;
      setState((prev) => ({ ...prev, loading: true, failed: false }));
      let movies = base;
      let page = start;
      let totalPages = Infinity;
      try {
        let added = 0;
        while (
          page <= Math.min(totalPages, MAX_PAGE) &&
          page < start + UNSEEN_MAX_FETCHES &&
          added < UNSEEN_BATCH
        ) {
          const result = await fetchPeopleMovies(
            peopleKey.split(",").map(Number),
            { genreId, keywordId, decade },
            page,
          );
          totalPages = result.totalPages;
          const fresh = result.movies.filter(
            (m) => !seenRef.current.has(m.tmdbMovieId),
          );
          movies = [...movies, ...fresh];
          added += fresh.length;
          page += 1;
        }
        if (id === latest.current) {
          setState({
            movies,
            nextPage: page,
            totalPages,
            loading: false,
            failed: false,
          });
        }
      } catch (error) {
        console.error("fetchPeopleMovies (unseen) failed", error);
        if (id === latest.current) {
          setState((prev) => ({ ...prev, loading: false, failed: true }));
        }
      }
    },
    [peopleKey, genreId, keywordId, decade],
  );

  useEffect(() => {
    if (!active || peopleKey === "") return;
    setState(UNSEEN_INITIAL);
    void loadFrom(1, []);
    return () => {
      latest.current += 1; // drop any in-flight result
    };
  }, [active, peopleKey, loadFrom]);

  return {
    ...state,
    hasMore: state.nextPage <= Math.min(state.totalPages, MAX_PAGE),
    loadMore: () => void loadFrom(state.nextPage, state.movies),
  };
}

export function PeopleMoviesPage({ locale }: { readonly locale: Locale }) {
  const t = getDictionary(locale).peopleMovies;
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="space-y-3 text-center">
        <h1 className="sr-only">{t.heading}</h1>
        <Skeleton className="mx-auto h-7 w-32" />
      </div>
    );
  }
  if (!user) return <SignInHero locale={locale} section="peopleMovies" />;
  return <PeopleMoviesView userId={user.uid} locale={locale} />;
}

function PeopleMoviesView({
  userId,
  locale,
}: {
  readonly userId: string;
  readonly locale: Locale;
}) {
  const t = getDictionary(locale).peopleMovies;
  const lists = useProfileLists(userId);
  const [view, setView] = useState(() =>
    // Reopens the view a visitor left; this only renders client-side, after auth.
    parsePeopleMoviesView(location.search),
  );
  const [data, setData] = useState<CategoryPage | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);

  const { selection, page, unseen } = view;
  const personIds = useMemo(
    () =>
      (lists?.followedPeople ?? [])
        .map((p) => p.tmdbId)
        .sort((a, b) => a - b)
        .slice(0, MAX_PEOPLE),
    [lists?.followedPeople],
  );
  const peopleKey = personIds.join(",");
  const { genreId, keywordId, decade } = selection;
  const seenIds = useMemo(
    () => new Set((lists?.seen ?? []).map((m) => m.tmdbId)),
    [lists?.seen],
  );
  const unseenList = useUnseenMovies(
    unseen && lists !== null,
    personIds,
    selection,
    seenIds,
  );

  useEffect(() => {
    if (peopleKey === "" || unseen) return;
    let cancelled = false;
    setData(null);
    setFailed(false);
    fetchPeopleMovies(
      peopleKey.split(",").map(Number),
      { genreId, keywordId, decade },
      page,
    )
      .then((result) => !cancelled && setData(result))
      .catch((error) => {
        console.error("fetchPeopleMovies failed", error);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [peopleKey, genreId, keywordId, decade, page, unseen]);

  // Keep the URL and tab title in step with the view, so the trail of
  // visited pages can link straight back to it.
  useEffect(() => {
    history.replaceState(
      null,
      "",
      `${location.pathname}${peopleMoviesViewToSearch(view)}`,
    );
    const genre = genreId === null ? null : findSuggestionCategory(genreId);
    const sub = genre?.subs.find((s) => s.keywordId === keywordId);
    document.title = [
      t.navLabel,
      genre && categoryLabel(genre, locale),
      sub && subcategoryLabel(sub, locale),
      unseen && t.onlyUnseen,
      !unseen && page > 1 && t.pageN(page),
    ]
      .filter(Boolean)
      .join(" · ")
      .concat(" — Pelicoolas");
    window.dispatchEvent(new Event(TRAIL_REFRESH_EVENT));
  }, [view, genreId, keywordId, page, unseen, locale, t]);

  function changeSelection(next: SuggestionSelection) {
    setView({ selection: next, page: 1, unseen });
  }

  function goToPage(next: number) {
    setView({ selection, page: next, unseen });
    window.scrollTo({ top: 0 });
  }

  if (lists && personIds.length === 0) {
    return (
      <EmptyState
        icon={UsersIcon}
        title={t.noPeopleHeading}
        body={t.noPeopleBody}
        asPageHeading
      >
        <Button render={<a href="/search" />}>
          {getDictionary(locale).common.search}
        </Button>
      </EmptyState>
    );
  }

  const totalPages = Math.min(data?.totalPages ?? 1, MAX_PAGE);
  const movies = unseen ? unseenList.movies : (data?.movies ?? null);
  // A failed "load more" keeps what is already on screen.
  const isFailed = unseen
    ? unseenList.failed && unseenList.movies.length === 0
    : failed;
  // Loading the first batch (nothing to show yet) vs. loading more below it.
  const initialLoading = unseen
    ? lists === null || (unseenList.loading && unseenList.movies.length === 0)
    : !data;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-medium">{t.heading}</h1>
        {lists && (
          <p className="text-sm text-muted-foreground">
            {t.subheading(personIds.length)}
          </p>
        )}
      </div>

      <CategoryFilters
        locale={locale}
        selection={selection}
        onChange={changeSelection}
        allLabel={t.allGenres}
        decadeAlways
      />
      <SubChip
        selected={unseen}
        onClick={() => setView({ selection, page: 1, unseen: !unseen })}
      >
        {t.onlyUnseen}
      </SubChip>

      {isFailed ? (
        <p className="text-center text-muted-foreground">{t.couldntLoad}</p>
      ) : initialLoading || !movies ? (
        <GridSkeleton />
      ) : movies.length === 0 && !(unseen && unseenList.hasMore) ? (
        <p className="py-10 text-center text-muted-foreground">
          {unseen ? t.allSeen : t.empty}
        </p>
      ) : (
        <>
          <div className={GRID_CLASS}>
            {movies.map((movie, index) => (
              <TrendingCard
                key={movie.tmdbMovieId}
                locale={locale}
                item={movie}
                eager={index < 6}
                className="w-full"
                quiet
                onOpen={() => setOpenId(movie.tmdbMovieId)}
              />
            ))}
          </div>
          {unseen
            ? unseenList.hasMore && (
                <div className="flex justify-center pt-2">
                  <Button
                    variant="outline"
                    disabled={unseenList.loading}
                    onClick={unseenList.loadMore}
                  >
                    {t.loadMore}
                  </Button>
                </div>
              )
            : totalPages > 1 && (
                <Pagination
                  locale={locale}
                  page={page}
                  totalPages={totalPages}
                  onChange={goToPage}
                />
              )}
        </>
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

function Pagination({
  locale,
  page,
  totalPages,
  onChange,
}: {
  readonly locale: Locale;
  readonly page: number;
  readonly totalPages: number;
  readonly onChange: (page: number) => void;
}) {
  const t = getDictionary(locale).peopleMovies;
  const pageButton =
    "focus-ring inline-flex size-9 items-center justify-center rounded-md text-sm tabular-nums transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40";
  return (
    <nav
      aria-label={t.paginationLabel}
      className="flex items-center justify-center gap-1 pt-2"
    >
      <button
        type="button"
        className={cn(
          pageButton,
          "text-muted-foreground hover:text-foreground",
        )}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label={t.previousPage}
      >
        <ChevronLeftIcon className="size-4" strokeWidth={1.5} />
      </button>
      {pageWindow(page, totalPages).map((n, i) =>
        n === null ? (
          <span
            key={`gap-${i}`}
            aria-hidden="true"
            className="px-1 text-muted-foreground"
          >
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            aria-current={n === page ? "page" : undefined}
            aria-label={t.goToPage(n)}
            className={cn(
              pageButton,
              n === page
                ? "bg-foreground font-medium text-background"
                : "text-muted-foreground hover:text-foreground",
            )}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ),
      )}
      <button
        type="button"
        className={cn(
          pageButton,
          "text-muted-foreground hover:text-foreground",
        )}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label={t.nextPage}
      >
        <ChevronRightIcon className="size-4" strokeWidth={1.5} />
      </button>
    </nav>
  );
}
