import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CalendarIcon,
  FlameIcon,
  ShareIcon,
  StarIcon,
  UsersIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfileLists } from "@/lib/hooks/useProfileLists";
import { useTopPeople } from "@/lib/hooks/useTopPeople";
import { subscribeToRecommendations } from "@/lib/firebase/firestore";
import {
  computeInsights,
  latestRecommendation,
  MIN_MOVIES_FOR_INSIGHTS,
} from "@/lib/insights";
import { profileUrl, shareContent } from "@/lib/shareProfile";
import { tmdbImageUrl } from "@/lib/tmdb/image";
import { getDictionary, type Locale } from "@/i18n";
import type { RecommendedMovie } from "@/types/filmography";

interface ProfileInsightsProps {
  readonly locale: Locale;
  readonly userId: string;
  readonly displayName: string | null;
  /** Owner sees "your" copy and the share button; followers see a read-only view. */
  readonly isOwner: boolean;
  readonly onOpenMovie: (movie: {
    tmdbId: number;
    mediaType?: "movie" | "tv";
  }) => void;
}

const MEDAL_CLASSES = [
  "bg-foreground text-background",
  "bg-muted text-foreground",
  "bg-muted text-foreground",
] as const;

// "Movie profile": stats derived purely from what's already stored per
// watched movie (year, rating, genres, watchedAt) plus followed people and
// the latest favorite. Sharing sends the profile link, whose preview image
// (see /api/og/profile) carries the numbers to people who haven't joined.
export function ProfileInsights({
  locale,
  userId,
  displayName,
  isOwner,
  onOpenMovie,
}: ProfileInsightsProps) {
  const t = getDictionary(locale).insights;
  const lists = useProfileLists(userId);
  const topPeople = useTopPeople(lists);
  const [sharing, setSharing] = useState(false);
  const [recommendations, setRecommendations] = useState<
    readonly RecommendedMovie[] | null
  >(null);

  useEffect(
    () => subscribeToRecommendations(userId, setRecommendations),
    [userId],
  );

  const insights = useMemo(
    () => (lists ? computeInsights(lists.seen) : null),
    [lists],
  );
  const latest = useMemo(
    () => (recommendations ? latestRecommendation(recommendations) : null),
    [recommendations],
  );

  if (!insights) return null;

  if (insights.total < MIN_MOVIES_FOR_INSIGHTS) {
    if (!isOwner) return null;
    return (
      <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
        {t.notEnough(MIN_MOVIES_FOR_INSIGHTS)}
      </div>
    );
  }

  const monthName = (month: number) =>
    new Intl.DateTimeFormat(locale, { month: "long" }).format(
      new Date(2000, month, 1),
    );

  const roleLabel = (department: string | null) =>
    department === "Directing"
      ? t.roleDirecting
      : department === "Acting"
        ? t.roleActing
        : (department ?? "");

  async function share() {
    setSharing(true);
    const result = await shareContent(
      profileUrl(userId),
      "Pelicoolas",
      t.shareText(displayName ?? "Pelicoolas", insights?.total ?? 0),
    );
    setSharing(false);
    if (result === "shared") toast.success(t.shared);
    else if (result === "copied") toast.success(t.copied);
    else if (result === "failed") toast.error(t.shareFailed);
  }

  const personality =
    (insights.topGenreId !== null && t.personality[insights.topGenreId]) ||
    t.personalityDefault;

  return (
    <section className="rounded-2xl border">
      <div className="space-y-5 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              {isOwner ? t.heading : t.headingOther(displayName ?? t.thisUser)}
            </p>
            <p className="text-2xl leading-tight font-medium tracking-tight">
              <span className="text-base text-muted-foreground">
                {isOwner ? t.personalityLabel : t.personalityLabelOther}
              </span>
              <br />
              <span className="capitalize">{personality}</span>
            </p>
          </div>
          {isOwner && (
            <Button size="sm" onClick={share} disabled={sharing}>
              <ShareIcon />
              {t.share}
            </Button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {insights.averageRating !== null && (
            <div className="rounded-xl border bg-muted/40 p-3.5">
              <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <StarIcon className="size-4" />
              </div>
              <p className="text-3xl leading-none font-medium tabular-nums">
                {insights.averageRating.toFixed(1)}
              </p>
              <p className="mt-1 text-xs font-medium">{t.averageRating}</p>
              <p className="text-xs text-muted-foreground">
                {t.averageRatingHint}
              </p>
            </div>
          )}
          {insights.bestYear && (
            <div className="rounded-xl border bg-muted/40 p-3.5">
              <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <CalendarIcon className="size-4" />
              </div>
              <p className="text-3xl leading-none font-medium tabular-nums">
                {insights.bestYear.year}
              </p>
              <p className="mt-1 text-xs font-medium">{t.bestYear}</p>
              <p className="text-xs text-muted-foreground">
                {t.bestYearBody(
                  insights.bestYear.count,
                  insights.bestYear.topTitle,
                )}
              </p>
            </div>
          )}
          {insights.busiestMonth && (
            <div className="rounded-xl border bg-muted/40 p-3.5">
              <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <FlameIcon className="size-4" />
              </div>
              <p className="text-3xl leading-none font-medium capitalize">
                {monthName(insights.busiestMonth.month)}
              </p>
              <p className="mt-1 text-xs font-medium">{t.busiestMonth}</p>
              <p className="text-xs text-muted-foreground">
                {t.busiestMonthBody(insights.busiestMonth.count)}
              </p>
            </div>
          )}
        </div>

        {topPeople === null ? (
          <Skeleton className="h-32 w-full rounded-xl" />
        ) : (
          topPeople.length > 0 && (
            <div className="space-y-3">
              <p className="flex items-center gap-1.5 text-sm font-medium">
                <UsersIcon className="size-4 text-muted-foreground" />
                {t.topPeople}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {topPeople.map(({ person, watched, watchlist }, index) => (
                  <a
                    key={person.tmdbId}
                    href={`/person/${person.tmdbId}`}
                    className="focus-ring group flex flex-col items-center gap-1.5 rounded-xl border bg-background/60 p-3 text-center transition-colors hover:bg-muted"
                  >
                    <div className="relative">
                      {person.profilePath ? (
                        <img
                          src={tmdbImageUrl(person.profilePath, 185)}
                          alt=""
                          loading="lazy"
                          className="size-16 rounded-full object-cover ring-1 ring-border sm:size-20"
                        />
                      ) : (
                        <div className="flex size-16 items-center justify-center rounded-full bg-muted text-xl font-medium ring-1 ring-border sm:size-20">
                          {person.name.slice(0, 1)}
                        </div>
                      )}
                      <span
                        className={`absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full text-xs font-medium tabular-nums ${MEDAL_CLASSES[index]}`}
                      >
                        {index + 1}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-sm leading-tight font-medium">
                      {person.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {roleLabel(person.knownForDepartment)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.topPeopleCounts(watched, watchlist)}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          )
        )}

        {latest && (
          <button
            type="button"
            onClick={() => onOpenMovie(latest)}
            className="focus-ring flex w-full items-center gap-3 rounded-xl border bg-background/60 p-3 text-left transition-colors hover:bg-muted"
          >
            {latest.posterPath ? (
              <img
                src={tmdbImageUrl(latest.posterPath, 185)}
                alt=""
                loading="lazy"
                className="aspect-[2/3] w-14 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <div className="aspect-[2/3] w-14 shrink-0 rounded-lg bg-muted" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                {t.latestRecommendation}
              </p>
              <p className="truncate text-base font-medium">{latest.title}</p>
              <p className="text-xs text-muted-foreground">
                {[
                  latest.releaseYear,
                  latest.voteAverage ? latest.voteAverage.toFixed(1) : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </button>
        )}
      </div>
    </section>
  );
}
