import { useState } from "react";
import { toast } from "sonner";
import { CheckIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addMovieToList, createList } from "@/lib/firebase/lists";
import { mapWithConcurrency } from "@/lib/concurrency";
import { CURATED_LISTS, type CuratedList } from "@/lib/curatedLists";
import { fetchMovieDetails } from "@/lib/movieData";
import { getDictionary, type Locale } from "@/i18n";
import type { MovieDetails } from "@/types/movie";
import type { MovieList } from "@/types/lists";

interface SuggestedListsProps {
  readonly locale: Locale;
  readonly userId: string;
  /** The user's current lists; a suggestion with the same name counts as already added. */
  readonly lists: readonly MovieList[];
}

const FETCH_CONCURRENCY = 4;

export function SuggestedLists({ locale, userId, lists }: SuggestedListsProps) {
  const t = getDictionary(locale).lists;
  const [addingId, setAddingId] = useState<string | null>(null);

  async function handleAdd(curated: CuratedList) {
    const name = curated.name[locale];
    setAddingId(curated.id);
    try {
      const found: MovieDetails[] = [];
      await mapWithConcurrency(
        curated.movieIds,
        FETCH_CONCURRENCY,
        async (movieId) => {
          const details = await fetchMovieDetails(movieId).catch(() => null);
          if (details) found.push(details);
        },
      );
      // Fetch first, create after: a TMDB outage must not leave an empty
      // list behind. Half is the floor for a list worth keeping.
      if (found.length < curated.movieIds.length / 2) {
        toast.error(t.couldntAddSuggested(name));
        return;
      }
      const listId = await createList(userId, name);
      // Keep the curated order in the doc ids' insertion sequence.
      const ordered = curated.movieIds
        .map((id) => found.find((m) => m.id === id))
        .filter((m): m is MovieDetails => m !== undefined);
      await Promise.all(
        ordered.map((m) =>
          addMovieToList(userId, listId, {
            tmdbId: m.id,
            title: m.title,
            posterPath: m.posterPath,
            releaseYear: m.releaseYear,
            voteAverage: m.voteAverage,
          }),
        ),
      );
      toast.success(t.suggestedAdded(name, ordered.length));
    } catch {
      toast.error(t.couldntAddSuggested(name));
    } finally {
      setAddingId(null);
    }
  }

  return (
    <section className="space-y-3" aria-labelledby="suggested-lists-heading">
      <div className="space-y-1">
        <h2 id="suggested-lists-heading" className="text-lg font-semibold">
          {t.suggestedHeading}
        </h2>
        <p className="text-sm text-muted-foreground">{t.suggestedSubtitle}</p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {CURATED_LISTS.map((curated) => {
          const name = curated.name[locale];
          const added = lists.some((l) => l.name === name);
          const adding = addingId === curated.id;
          return (
            <li
              key={curated.id}
              className="card-elevated flex flex-col justify-between gap-3 rounded-lg border p-4"
            >
              <div className="space-y-1">
                <p className="font-medium">{name}</p>
                <p className="text-sm text-muted-foreground">
                  {curated.description[locale]}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t.movieCount(curated.movieIds.length)}
                </p>
              </div>
              <Button
                type="button"
                variant={added ? "outline" : "default"}
                size="sm"
                className="self-start"
                disabled={added || addingId !== null}
                onClick={() => void handleAdd(curated)}
              >
                {added ? (
                  <CheckIcon data-icon="inline-start" />
                ) : (
                  <PlusIcon data-icon="inline-start" />
                )}
                {added
                  ? t.suggestedAlreadyAdded
                  : adding
                    ? t.creating
                    : t.addSuggested}
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
