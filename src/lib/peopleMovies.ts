import {
  parseSuggestionSelection,
  type SuggestionSelection,
} from "./suggestionCategories";

/** The filters and page of the "all their movies" view, as kept in the URL. */
export interface PeopleMoviesView {
  readonly selection: SuggestionSelection;
  readonly page: number;
}

export function parsePeopleMoviesView(search: string): PeopleMoviesView {
  const page = Number(new URLSearchParams(search).get("page"));
  return {
    selection: parseSuggestionSelection(search),
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

/** The query string (leading "?", or empty) that reopens a view. */
export function peopleMoviesViewToSearch({
  selection,
  page,
}: PeopleMoviesView): string {
  const params = new URLSearchParams();
  if (selection.genreId !== null) {
    params.set("genre", String(selection.genreId));
    if (selection.keywordId !== null) {
      params.set("keyword", String(selection.keywordId));
    }
  }
  // Unlike /suggestions, a decade stands on its own here.
  if (selection.decade !== null) {
    params.set("decade", String(selection.decade));
  }
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

/**
 * The page numbers to show: first, last and a window around the current
 * page, with `null` marking a gap ("…").
 */
export function pageWindow(
  current: number,
  total: number,
  radius = 1,
): readonly (number | null)[] {
  const pages = new Set(
    [
      1,
      total,
      ...Array.from({ length: 2 * radius + 1 }, (_, i) => current - radius + i),
    ].filter((n) => n >= 1 && n <= total),
  );
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((n, i) =>
    i > 0 && n - sorted[i - 1] > 1 ? [null, n] : [n],
  );
}
