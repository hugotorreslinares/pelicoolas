import { useEffect, useRef, useState } from "react";
import { SparklesIcon } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { SignInHero } from "@/components/auth/SignInHero";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/hooks/useAuth";
import {
  subscribeToFollowedPeople,
  subscribeToSeenMovies,
} from "@/lib/firebase/firestore";
import { fetchPersonData } from "@/lib/movieData";
import { mapWithConcurrency } from "@/lib/concurrency";
import { getDictionary } from "@/i18n";
import { useLocale } from "@/lib/hooks/useLocale";
import type { FollowedPerson } from "@/types/filmography";
import type { FilmographyMovie } from "@/types/movie";

interface PersonData {
  readonly person: FollowedPerson;
  readonly movies: readonly FilmographyMovie[] | null;
}

function decadeOf(year: number): string {
  return `${Math.floor(year / 10) * 10}s`;
}

export function WrappedStats() {
  const locale = useLocale();
  const t = getDictionary(locale).wrapped;
  const { user, loading: authLoading } = useAuth();
  const [people, setPeople] = useState<readonly FollowedPerson[] | null>(null);
  const [dataById, setDataById] = useState<Record<number, PersonData>>({});
  const [seenIds, setSeenIds] = useState<ReadonlySet<number>>(new Set());
  const fetchedMoviesRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (!user) {
      setPeople(null);
      return;
    }
    return subscribeToFollowedPeople(user.uid, setPeople);
  }, [user]);

  useEffect(() => {
    if (!user) {
      setSeenIds(new Set());
      return;
    }
    return subscribeToSeenMovies(user.uid, setSeenIds);
  }, [user]);

  // Movie list (with release years) is the same TMDB proxy response
  // FollowedPersonCard/Dashboard already fetch — fetchPersonData caches it
  // in localStorage, so this doesn't cost a fresh request per visit.
  useEffect(() => {
    if (!people) return;
    const toFetch = people.filter(
      (person) => !fetchedMoviesRef.current.has(person.tmdbId),
    );
    for (const person of toFetch) fetchedMoviesRef.current.add(person.tmdbId);

    void mapWithConcurrency(toFetch, 6, async (person) => {
      try {
        const data = await fetchPersonData(person.tmdbId);
        if (!data) throw new Error("request failed");
        setDataById((prev) => ({
          ...prev,
          [person.tmdbId]: { person, movies: data.movies },
        }));
      } catch {
        setDataById((prev) => ({
          ...prev,
          [person.tmdbId]: { person, movies: [] },
        }));
      }
    });
  }, [people]);

  if (authLoading || (user && people === null)) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!user) {
    return <SignInHero locale={locale} section="wrapped" />;
  }

  if (!people || people.length === 0) {
    return <EmptyState icon={SparklesIcon} title={t.emptyFollowSomeone} />;
  }

  const entries = Object.values(dataById);
  const stillLoading =
    entries.length < people.length || entries.some((e) => e.movies === null);

  if (stillLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  function watchedCountFor(entry: PersonData): number {
    return (entry.movies ?? []).filter((m) => seenIds.has(m.tmdbMovieId))
      .length;
  }

  const totalWatched = entries.reduce((sum, e) => sum + watchedCountFor(e), 0);

  const personWithMost = entries.reduce<PersonData | null>((best, e) => {
    if (!best || watchedCountFor(e) > watchedCountFor(best)) return e;
    return best;
  }, null);

  const decadeCounts: Record<string, number> = {};
  for (const entry of entries) {
    for (const movie of entry.movies ?? []) {
      if (!seenIds.has(movie.tmdbMovieId) || movie.releaseYear === null) {
        continue;
      }
      const decade = decadeOf(movie.releaseYear);
      decadeCounts[decade] = (decadeCounts[decade] ?? 0) + 1;
    }
  }
  const topDecade =
    Object.entries(decadeCounts).sort((a, b) => b[1] - a[1])[0] ?? null;

  if (totalWatched === 0) {
    return (
      <p className="text-center text-muted-foreground">{t.emptyMarkSome}</p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">
            {t.moviesWatched}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold">{totalWatched}</p>
        </CardContent>
      </Card>

      {personWithMost && watchedCountFor(personWithMost) > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              {t.mostWatched}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <a
              href={`/person/${personWithMost.person.tmdbId}`}
              className="focus-ring text-lg font-semibold hover:underline"
            >
              {personWithMost.person.name}
            </a>
            <p className="text-sm text-muted-foreground">
              {t.movieCount(watchedCountFor(personWithMost))}
            </p>
          </CardContent>
        </Card>
      )}

      {topDecade && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              {t.favoriteDecade}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{topDecade[0]}</p>
            <p className="text-sm text-muted-foreground">
              {t.moviesFromThen(topDecade[1])}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
