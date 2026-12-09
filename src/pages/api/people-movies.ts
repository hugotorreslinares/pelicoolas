import type { APIRoute } from "astro";
import { getCatalogMovies } from "@/lib/tmdb/movies";
import { TmdbError } from "@/lib/tmdb/client";
import {
  findSuggestionCategory,
  isSuggestionDecade,
  isSuggestionSubcategory,
} from "@/lib/suggestionCategories";
import {
  jsonResponse,
  errorResponse,
  logApiError,
  rateLimitResponse,
} from "@/lib/api";

export const prerender = false;

const CACHE_SECONDS = 60 * 60 * 6; // 6h — filmographies barely move
const MAX_PEOPLE = 100;
// Low on purpose: the point is "everything they made", not "what's popular".
const MIN_VOTES = 5;

function optionalInt(raw: string | null): number | null | "invalid" {
  if (raw === null) return null;
  const n = Number(raw);
  return Number.isInteger(n) ? n : "invalid";
}

export const GET: APIRoute = async ({ url, request }) => {
  const limited = rateLimitResponse(request, "people-movies", 60, 60_000);
  if (limited) return limited;

  const params = url.searchParams;
  const personIds = (params.get("people") ?? "").split(",").map(Number);
  if (
    personIds.length === 0 ||
    personIds.length > MAX_PEOPLE ||
    !personIds.every((n) => Number.isInteger(n) && n > 0)
  ) {
    return errorResponse("Invalid people", 400);
  }

  const genreId = optionalInt(params.get("genre"));
  if (
    genreId === "invalid" ||
    (genreId !== null && !findSuggestionCategory(genreId))
  ) {
    return errorResponse("Invalid genre", 400);
  }
  const keywordId = optionalInt(params.get("keyword"));
  // Subcategories only exist inside a genre, and only the verified ones.
  if (
    keywordId === "invalid" ||
    (keywordId !== null &&
      (genreId === null || !isSuggestionSubcategory(genreId, keywordId)))
  ) {
    return errorResponse("Invalid keyword", 400);
  }
  const decade = optionalInt(params.get("decade"));
  if (
    decade === "invalid" ||
    (decade !== null && !isSuggestionDecade(decade))
  ) {
    return errorResponse("Invalid decade", 400);
  }
  const page = Number(params.get("page") ?? "1");
  if (!Number.isInteger(page) || page < 1) {
    return errorResponse("Invalid page", 400);
  }

  try {
    const result = await getCatalogMovies(
      { genreId, keywordId, decade, personIds },
      page,
      MIN_VOTES,
    );
    return jsonResponse(result, CACHE_SECONDS);
  } catch (error) {
    if (error instanceof TmdbError) {
      logApiError("people-movies", error);
      return errorResponse("TMDB unavailable", 502);
    }
    throw error;
  }
};
