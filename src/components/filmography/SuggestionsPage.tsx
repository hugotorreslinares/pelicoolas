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
import { fetchMovieCandidates } from "@/lib/movieData";
import {
  MIN_SEEDS_FOR_SUGGESTIONS,
  PAGE_MOVIE_LIMIT,
  PAGE_SEED_LIMIT,
  pickSeeds,
  rankMovies,
} from "@/lib/suggestions";
import { getDictionary, type Locale } from "@/i18n";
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
  const [candidates, setCandidates] = useState<ReadonlyMap<
    number,
    readonly TrendingMovie[]
  > | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);

  const seeds = lists ? pickSeeds(lists.seen, PAGE_SEED_LIMIT) : [];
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
      lists && candidates && ignored
        ? rankMovies(
            candidates,
            lists.seen,
            lists.watchlist,
            PAGE_MOVIE_LIMIT,
            ignored,
          )
        : [],
    [lists, candidates, ignored],
  );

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

  if (lists && seeds.length < MIN_SEEDS_FOR_SUGGESTIONS) {
    return (
      <EmptyState
        asPageHeading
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
    return (
      <div className="space-y-3 text-center">
        <h1 className="sr-only">{t.heading}</h1>
        <p className="text-muted-foreground">{t.couldntLoad}</p>
      </div>
    );
  }

  if (!lists || !candidates || !ignored) {
    return (
      <div className="space-y-4">
        <h1 className="sr-only">{t.heading}</h1>
        <Skeleton className="h-7 w-40" />
        <div className={GRID_CLASS}>
          {Array.from({ length: 12 }, (_, i) => (
            <Skeleton key={i} className="aspect-2/3 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          {t.heading}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t.count(movies.length)}
        </p>
      </div>
      <div className={`stagger-in ${GRID_CLASS}`}>
        {movies.map((movie, index) => (
          <TrendingCard
            key={movie.tmdbMovieId}
            locale={locale}
            item={movie}
            eager={index < 6}
            className="w-full"
            onIgnore={() => void handleIgnore(movie)}
            onOpen={() => setOpenId(movie.tmdbMovieId)}
          />
        ))}
      </div>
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

const GRID_CLASS =
  "grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6";
