import { useState } from "react";
import { XIcon } from "lucide-react";
import { MovieDetailsDialog } from "./MovieDetailsDialog";
import { MovieActions } from "@/components/movies/MovieActions";
import { useMovieActionState } from "@/lib/hooks/useMovieActionState";
import { tmdbImageUrl, tmdbWidthSrcSet } from "@/lib/tmdb/image";
import { cn } from "@/lib/utils";
import { getDictionary, type Locale } from "@/i18n";
import type { TrendingMovie } from "@/types/movie";

const POSTER_WIDTHS = [185, 342, 500];

// Poster buttons stay out of the way until the card is hovered or focused;
// touch screens have no hover, so they stay visible there.
const REVEAL_ON_HOVER =
  "opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100";

interface TrendingSliderProps {
  readonly locale: Locale;
  readonly items: readonly TrendingMovie[];
  readonly mediaType: "movie" | "tv";
  readonly heading: string;
}

export function TrendingSlider({
  locale,
  items,
  mediaType,
  heading,
}: TrendingSliderProps) {
  const [openId, setOpenId] = useState<number | null>(null);

  if (items.length === 0) return null;

  return (
    <div className="space-y-2 text-left">
      <p className="text-sm font-medium text-muted-foreground">{heading}</p>
      <div className="stagger-in flex gap-3 overflow-x-auto scroll-thin pb-1">
        {items.map((item, index) => (
          <TrendingCard
            locale={locale}
            key={item.tmdbMovieId}
            item={item}
            eager={index === 0}
            onOpen={() => setOpenId(item.tmdbMovieId)}
          />
        ))}
      </div>

      {openId !== null && (
        <MovieDetailsDialog
          movieId={openId}
          mediaType={mediaType}
          open={openId !== null}
          onOpenChange={(open) => !open && setOpenId(null)}
        />
      )}
    </div>
  );
}

interface TrendingCardProps {
  readonly locale: Locale;
  readonly item: TrendingMovie;
  readonly eager: boolean;
  readonly onOpen: () => void;
  /** Width override — grids size the card by their column, sliders by a fixed width. */
  readonly className?: string;
  /** When set, shows a "not interested" button on the poster. */
  readonly onIgnore?: () => void;
  /** Catalog look: actions appear on hover/focus only, no zoom or lift, year + score as meta. */
  readonly quiet?: boolean;
  /** Why this was suggested, shown under the meta line (quiet cards only). */
  readonly reason?: string;
}

export function TrendingCard({
  locale,
  item,
  eager,
  onOpen,
  className = "w-28 shrink-0 sm:w-32",
  onIgnore,
  quiet = false,
  reason,
}: TrendingCardProps) {
  const t = getDictionary(locale);
  // A signed-out click just opens the dialog, which has its own sign-in
  // prompt — no room for an inline hint in a dense slider.
  const { watched, inWatchlist, ready, toggleWatched, toggleWatchlist } =
    useMovieActionState(item, onOpen);

  return (
    <div className={`group text-left ${className}`}>
      <div
        className={cn(
          "relative overflow-hidden rounded-lg border",
          !quiet && "card-elevated",
        )}
      >
        <button
          type="button"
          onClick={onOpen}
          className="focus-ring block w-full"
          aria-label={t.cards.viewDetailsFor(item.title)}
        >
          {item.posterPath ? (
            <img
              src={tmdbImageUrl(item.posterPath, 185)}
              srcSet={tmdbWidthSrcSet(item.posterPath, POSTER_WIDTHS)}
              sizes="128px"
              alt=""
              // First poster of each slider is a plausible LCP element for a
              // signed-out visitor — eager + high priority, rest stay lazy.
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : undefined}
              className={cn(
                "aspect-[2/3] w-full bg-muted object-cover",
                !quiet && "transition-transform group-hover:scale-105",
              )}
            />
          ) : (
            <div className="flex aspect-[2/3] w-full items-center justify-center bg-muted text-xs text-muted-foreground">
              {t.cards.noPoster}
            </div>
          )}
        </button>

        <MovieActions
          movie={item}
          watched={watched}
          inWatchlist={inWatchlist}
          onToggleWatched={toggleWatched}
          onToggleWatchlist={toggleWatchlist}
          disabled={!ready}
          size="sm"
          className={quiet ? REVEAL_ON_HOVER : undefined}
        />
        {onIgnore && (
          <button
            type="button"
            onClick={onIgnore}
            title={t.suggestions.ignore}
            aria-label={t.suggestions.ignoreFor(item.title)}
            className={cn(
              "focus-ring absolute top-2 left-2 flex size-8 items-center justify-center rounded-full border bg-secondary text-secondary-foreground shadow hover:bg-accent",
              quiet && REVEAL_ON_HOVER,
            )}
          >
            <XIcon className="size-4" />
          </button>
        )}
      </div>
      <p
        className={cn("truncate text-sm font-medium", quiet ? "mt-2" : "mt-1")}
      >
        {item.title}
      </p>
      {quiet ? (
        <>
          <p className="text-xs text-muted-foreground tabular-nums">
            {[
              item.releaseYear,
              typeof item.voteAverage === "number"
                ? `${Math.round(item.voteAverage * 10)}%`
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {reason && (
            <p className="mt-0.5 line-clamp-2 text-xs text-secondary-foreground">
              {reason}
            </p>
          )}
        </>
      ) : (
        typeof item.voteAverage === "number" && (
          <p className="text-xs text-muted-foreground">
            {Math.round(item.voteAverage * 10)}%
          </p>
        )
      )}
    </div>
  );
}
