import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TrendingSlider } from "./TrendingSlider";
import { useAuth } from "@/lib/hooks/useAuth";
import { useIgnored } from "@/lib/hooks/useIgnored";
import { useProfileLists } from "@/lib/hooks/useProfileLists";
import { fetchMovieDetails, fetchSimilarMovies } from "@/lib/movieData";
import {
  MIN_SEEDS_FOR_SUGGESTIONS,
  pickSeeds,
  rankMovies,
  rankPeople,
} from "@/lib/suggestions";
import { tmdbImageUrl, tmdbDensitySrcSet } from "@/lib/tmdb/image";
import { getDictionary, type Locale } from "@/i18n";
import type { MovieDetails, TrendingMovie } from "@/types/movie";

interface SuggestionsProps {
  readonly locale: Locale;
}

// Signed-out visitors have no taste signal, so render nothing for them.
export function Suggestions({ locale }: SuggestionsProps) {
  const { user } = useAuth();
  if (!user) return null;
  return <SuggestionsFor userId={user.uid} locale={locale} />;
}

interface SeedData {
  readonly similar: ReadonlyMap<number, readonly TrendingMovie[]>;
  readonly details: readonly MovieDetails[];
}

// No LLM: "similar" lists and credits come from TMDB through the same
// cached wrappers the rest of the app uses; ranking is pure (lib/suggestions).
function SuggestionsFor({
  userId,
  locale,
}: {
  readonly userId: string;
  readonly locale: Locale;
}) {
  const t = getDictionary(locale).suggestions;
  const lists = useProfileLists(userId);
  const ignored = useIgnored(userId);
  const [data, setData] = useState<SeedData | null>(null);

  const seeds = lists ? pickSeeds(lists.seen) : [];
  // Refetch only when the set of seeds changes, not on every Firestore echo.
  const seedKey = seeds.map((s) => s.tmdbId).join(",");

  useEffect(() => {
    if (seeds.length < MIN_SEEDS_FOR_SUGGESTIONS) return;
    let cancelled = false;
    void Promise.all(
      seeds.map(async (seed) => {
        const [similar, details] = await Promise.all([
          fetchSimilarMovies(seed.tmdbId),
          fetchMovieDetails(seed.tmdbId),
        ]);
        return { id: seed.tmdbId, similar, details };
      }),
    )
      .then((results) => {
        if (cancelled) return;
        setData({
          similar: new Map(results.map((r) => [r.id, r.similar])),
          details: results.flatMap((r) => (r.details ? [r.details] : [])),
        });
      })
      .catch((error) => {
        // Suggestions are a bonus; a TMDB hiccup just hides the block.
        console.error("Suggestions: fetch failed", error);
      });
    return () => {
      cancelled = true;
    };
    // seedKey already encodes `seeds`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedKey]);

  const movies = useMemo(
    () =>
      lists && data && ignored
        ? rankMovies(data.similar, lists.seen, lists.watchlist, 12, ignored)
        : [],
    [lists, data, ignored],
  );
  const people = useMemo(
    () => (lists && data ? rankPeople(data.details, lists.followedPeople) : []),
    [lists, data],
  );

  return (
    <div className="space-y-6">
      <TrendingSlider
        locale={locale}
        items={movies}
        mediaType="movie"
        heading={t.moviesHeading}
      />
      <Button variant="outline" size="sm" render={<a href="/suggestions" />}>
        {t.seeAll}
      </Button>
      {people.length > 0 && (
        <div className="space-y-2 text-left">
          <p className="text-sm font-medium text-muted-foreground">
            {t.peopleHeading}
          </p>
          <ul className="flex gap-3 overflow-x-auto scroll-thin pb-1">
            {people.map((p) => (
              <li key={p.personId} className="w-28 shrink-0 sm:w-32">
                <a
                  href={`/person/${p.personId}`}
                  className="focus-ring card-elevated flex flex-col items-center gap-2 rounded-lg border p-3 text-center hover:bg-accent"
                >
                  <Avatar className="h-16 w-16">
                    <AvatarImage
                      src={
                        p.profilePath
                          ? tmdbImageUrl(p.profilePath, 92)
                          : undefined
                      }
                      srcSet={
                        p.profilePath
                          ? tmdbDensitySrcSet(p.profilePath, 92, 185)
                          : undefined
                      }
                      alt=""
                      loading="lazy"
                    />
                    <AvatarFallback>{p.name.slice(0, 1)}</AvatarFallback>
                  </Avatar>
                  <span className="w-full truncate text-sm font-medium">
                    {p.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {p.role === "director" ? t.director : t.actor}
                    {p.seedCount > 1 && ` · ${t.inSeeds(p.seedCount)}`}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
