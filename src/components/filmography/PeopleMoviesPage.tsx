import { useEffect, useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, UsersIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { SignInHero } from "@/components/auth/SignInHero";
import { CategoryFilters } from "./CategoryFilters";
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
import { getDictionary, type Locale } from "@/i18n";

// The endpoint takes at most this many people; the oldest follows win.
const MAX_PEOPLE = 100;
// TMDB won't page past 500.
const MAX_PAGE = 500;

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

  const { selection, page } = view;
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

  useEffect(() => {
    if (peopleKey === "") return;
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
  }, [peopleKey, genreId, keywordId, decade, page]);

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
      page > 1 && t.pageN(page),
    ]
      .filter(Boolean)
      .join(" · ")
      .concat(" — Pelicoolas");
    window.dispatchEvent(new Event(TRAIL_REFRESH_EVENT));
  }, [view, genreId, keywordId, page, locale, t]);

  function changeSelection(next: SuggestionSelection) {
    setView({ selection: next, page: 1 });
  }

  function goToPage(next: number) {
    setView({ selection, page: next });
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

      {failed ? (
        <p className="text-center text-muted-foreground">{t.couldntLoad}</p>
      ) : !data ? (
        <GridSkeleton />
      ) : data.movies.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">{t.empty}</p>
      ) : (
        <>
          <div className={GRID_CLASS}>
            {data.movies.map((movie, index) => (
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
          {totalPages > 1 && (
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
