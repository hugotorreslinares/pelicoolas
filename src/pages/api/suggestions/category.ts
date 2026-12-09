import type { APIRoute } from "astro";
import { getCategoryMovies } from "@/lib/tmdb/movies";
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

const CACHE_SECONDS = 60 * 60 * 24; // 1d — same as /api/movie/[id]/candidates

export const GET: APIRoute = async ({ url, request }) => {
  const limited = rateLimitResponse(
    request,
    "suggestions-category",
    60,
    60_000,
  );
  if (limited) return limited;

  const genreId = Number(url.searchParams.get("genre"));
  if (!Number.isInteger(genreId) || !findSuggestionCategory(genreId)) {
    return errorResponse("Invalid genre", 400);
  }

  const keywordParam = url.searchParams.get("keyword");
  const keywordId = keywordParam === null ? null : Number(keywordParam);
  // Only the verified subcategories are accepted — not arbitrary TMDB keywords.
  if (
    keywordId !== null &&
    !(
      Number.isInteger(keywordId) && isSuggestionSubcategory(genreId, keywordId)
    )
  ) {
    return errorResponse("Invalid keyword", 400);
  }

  const decadeParam = url.searchParams.get("decade");
  const decade = decadeParam === null ? null : Number(decadeParam);
  if (decade !== null && !isSuggestionDecade(decade)) {
    return errorResponse("Invalid decade", 400);
  }

  const page = Number(url.searchParams.get("page") ?? "1");
  if (!Number.isInteger(page) || page < 1) {
    return errorResponse("Invalid page", 400);
  }

  try {
    const result = await getCategoryMovies(genreId, keywordId, decade, page);
    return jsonResponse(result, CACHE_SECONDS);
  } catch (error) {
    if (error instanceof TmdbError) {
      logApiError("suggestions-category", error);
      return errorResponse("TMDB unavailable", 502);
    }
    throw error;
  }
};
