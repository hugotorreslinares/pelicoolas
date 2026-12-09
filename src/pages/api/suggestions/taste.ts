import type { APIRoute } from "astro";
import { getTasteMovies } from "@/lib/tmdb/movies";
import { TmdbError } from "@/lib/tmdb/client";
import { findSuggestionCategory } from "@/lib/suggestionCategories";
import {
  jsonResponse,
  errorResponse,
  logApiError,
  rateLimitResponse,
} from "@/lib/api";

export const prerender = false;

const CACHE_SECONDS = 60 * 60 * 6;
const MAX_GENRES = 3;
const MAX_PEOPLE = 5;

/** "1,2,3" -> [1, 2, 3]; null when any part isn't a positive integer. */
function parseIds(raw: string | null, max: number): number[] | null {
  if (raw === null || raw === "") return [];
  const ids = raw.split(",").map(Number);
  if (ids.length > max || !ids.every((n) => Number.isInteger(n) && n > 0)) {
    return null;
  }
  return ids;
}

export const GET: APIRoute = async ({ url, request }) => {
  const limited = rateLimitResponse(request, "suggestions-taste", 30, 60_000);
  if (limited) return limited;

  const genreIds = parseIds(url.searchParams.get("genres"), MAX_GENRES);
  const personIds = parseIds(url.searchParams.get("people"), MAX_PEOPLE);
  if (
    genreIds === null ||
    personIds === null ||
    genreIds.length + personIds.length === 0 ||
    !genreIds.every((id) => findSuggestionCategory(id))
  ) {
    return errorResponse("Invalid genres or people", 400);
  }

  try {
    const { movies } = await getTasteMovies({ genreIds, personIds }, 1);
    return jsonResponse({ results: movies }, CACHE_SECONDS);
  } catch (error) {
    if (error instanceof TmdbError) {
      logApiError("suggestions-taste", error);
      return errorResponse("TMDB unavailable", 502);
    }
    throw error;
  }
};
